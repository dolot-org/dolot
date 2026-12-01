use std::{
    env, fs,
    io::{self, ErrorKind, Write},
    path::{Path, PathBuf},
    process::Command,
};

use anyhow::{Context, Result, bail, ensure};
use clap::ValueEnum;
use serde_json::{Value, json};
use toml_edit::{Array, DocumentMut, value};

use crate::storage;

const SERVER_NAME: &str = "dotlo";
const SERVER_ARG: &str = "serve";

#[derive(Clone, Copy, PartialEq, Eq, ValueEnum)]
pub enum Target {
    Codex,
    ClaudeCode,
    Cursor,
    ClaudeDesktop,
    VsCode,
}

pub enum Agent {
    Codex(PathBuf),
    ClaudeCode(PathBuf),
    Cursor(PathBuf),
    ClaudeDesktop(PathBuf),
    VsCode(PathBuf),
}

impl Agent {
    pub fn target(&self) -> Target {
        match self {
            Self::Codex(_) => Target::Codex,
            Self::ClaudeCode(_) => Target::ClaudeCode,
            Self::Cursor(_) => Target::Cursor,
            Self::ClaudeDesktop(_) => Target::ClaudeDesktop,
            Self::VsCode(_) => Target::VsCode,
        }
    }

    fn name(&self) -> &'static str {
        match self {
            Self::Codex(_) => "Codex",
            Self::ClaudeCode(_) => "Claude Code",
            Self::Cursor(_) => "Cursor",
            Self::ClaudeDesktop(_) => "Claude Desktop",
            Self::VsCode(_) => "VS Code",
        }
    }

    fn register(&self, executable: &str) -> Result<()> {
        let args = [SERVER_ARG];
        match self {
            Self::Codex(path) => configure_codex(path, executable),
            Self::Cursor(path) | Self::ClaudeDesktop(path) => {
                configure_json(path, json!({ "command": executable, "args": args }))
            }
            Self::ClaudeCode(cli) => {
                let arguments = [
                    "mcp",
                    "add",
                    "--scope",
                    "user",
                    "--transport",
                    "stdio",
                    SERVER_NAME,
                    "--",
                    executable,
                    SERVER_ARG,
                ];
                run_cli(cli, &arguments)
            }
            Self::VsCode(cli) => {
                let definition = json!({ "name": SERVER_NAME, "type": "stdio", "command": executable, "args": args });
                let definition = definition.to_string();
                #[cfg(windows)]
                if let Some(root) = cli.parent().and_then(Path::parent) {
                    // Use the same Electron CLI entry point as bin/code.cmd so JSON is passed as a literal argument.
                    let electron = root.join("Code.exe");
                    let script = root.join("resources/app/out/cli.js");
                    if electron.is_file() && script.is_file() {
                        return checked_output(
                            Command::new(electron)
                                .env("ELECTRON_RUN_AS_NODE", "1")
                                .arg(script)
                                .arg("--add-mcp")
                                .arg(&definition),
                        );
                    }
                }
                run_cli(cli, &["--add-mcp", &definition])
            }
        }
    }
}

pub fn detect() -> Result<Vec<Agent>> {
    let home = dirs::home_dir().context("Could not locate your home directory")?;
    let config = dirs::config_dir().context("Could not locate your configuration directory")?;
    let codex = env::var_os("CODEX_HOME")
        .filter(|path| !path.is_empty())
        .map(PathBuf::from)
        .unwrap_or_else(|| home.join(".codex"));
    let cursor = home.join(".cursor");
    let desktop = config.join("Claude");
    let mut agents = Vec::new();
    if codex.is_dir() || which::which("codex").is_ok() {
        agents.push(Agent::Codex(codex.join("config.toml")));
    }
    if let Ok(cli) = which::which("claude") {
        agents.push(Agent::ClaudeCode(cli));
    } else {
        let cli = home
            .join(".local")
            .join("bin")
            .join(format!("claude{}", env::consts::EXE_SUFFIX));
        if cli.is_file() {
            agents.push(Agent::ClaudeCode(cli));
        }
    }
    if cursor.is_dir() || which::which("cursor").is_ok() {
        agents.push(Agent::Cursor(cursor.join("mcp.json")));
    }
    if desktop.is_dir() {
        agents.push(Agent::ClaudeDesktop(
            desktop.join("claude_desktop_config.json"),
        ));
    }
    if let Ok(cli) = which::which("code") {
        agents.push(Agent::VsCode(cli));
    }
    Ok(agents)
}

pub fn register(agents: Vec<Agent>) -> Result<()> {
    let bin = durable_binary()?;
    eprintln!("Installed {}", bin.display());
    if agents.is_empty() {
        eprintln!("Add the installed executable with the serve argument to your MCP client");
        return Ok(());
    }
    let executable = bin
        .to_str()
        .context("The Dotlo executable path must be valid UTF-8")?;
    let mut failed = Vec::new();
    for agent in agents {
        match agent.register(executable) {
            Ok(()) => eprintln!("Configured {}", agent.name()),
            Err(error) => {
                eprintln!("{}: {error:#}", agent.name());
                failed.push(agent.name());
            }
        }
    }
    ensure!(
        failed.is_empty(),
        "Could not configure {}",
        failed.join(", ")
    );
    eprintln!("Restart your agent to load Dotlo");
    Ok(())
}

fn durable_binary() -> Result<PathBuf> {
    let current = env::current_exe()?;
    let directory = storage::prepare_directory()?;
    let destination = directory.join(format!("dotlo-mcp{}", env::consts::EXE_SUFFIX));
    if current != destination {
        let mut binary = fs::File::open(&current)?;
        let permissions = binary.metadata()?.permissions();
        storage::replace(&destination, |file| {
            io::copy(&mut binary, file)?;
            file.set_permissions(permissions)?;
            Ok(())
        })
        .with_context(|| {
            format!(
                "Could not install {}. Close running Dotlo MCP processes and retry",
                destination.display()
            )
        })?;
    }
    Ok(destination)
}

fn run_cli(cli: &Path, args: &[&str]) -> Result<()> {
    checked_output(Command::new(cli).args(args))
}

fn checked_output(command: &mut Command) -> Result<()> {
    let output = command.output()?;
    if output.status.success() {
        return Ok(());
    }
    let error = String::from_utf8_lossy(if output.stderr.is_empty() {
        &output.stdout
    } else {
        &output.stderr
    });
    bail!("{}", error.trim())
}

fn read_config(path: &Path) -> Result<Option<String>> {
    match fs::read_to_string(path) {
        Ok(text) => Ok(Some(text)),
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(None),
        Err(error) => Err(error).with_context(|| format!("Could not read {}", path.display())),
    }
}

fn write_config(path: &Path, write: impl FnOnce(&mut fs::File) -> Result<()>) -> Result<()> {
    fs::create_dir_all(path.parent().context("Missing configuration directory")?)?;
    storage::replace(path, write).with_context(|| format!("Could not update {}", path.display()))
}

fn configure_codex(path: &Path, executable: &str) -> Result<()> {
    let mut config: DocumentMut = read_config(path)?
        .unwrap_or_default()
        .parse()
        .with_context(|| format!("Invalid TOML in {}", path.display()))?;
    let servers = config.entry("mcp_servers").or_insert_with(toml_edit::table);
    let servers = servers
        .as_table_like_mut()
        .context("Codex mcp_servers must be a table")?;
    if let Some(existing) = servers.get(SERVER_NAME) {
        let existing = existing
            .as_table_like()
            .context("Codex already has a Dotlo entry")?;
        let same_args = existing
            .get("args")
            .and_then(|args| args.as_array())
            .is_some_and(|args| {
                args.len() == 1 && args.get(0).and_then(|arg| arg.as_str()) == Some(SERVER_ARG)
            });
        ensure!(
            existing.get("command").and_then(|entry| entry.as_str()) == Some(executable)
                && same_args,
            "A different Dotlo server is already configured in {}",
            path.display()
        );
        return Ok(());
    }
    let mut server = toml_edit::Table::new();
    let mut args = Array::new();
    args.push(SERVER_ARG);
    server.insert("command", value(executable));
    server.insert("args", value(args));
    servers.insert(SERVER_NAME, toml_edit::Item::Table(server));
    write_config(path, |file| {
        Ok(file.write_all(config.to_string().as_bytes())?)
    })
}

fn configure_json(path: &Path, entry: Value) -> Result<()> {
    let mut config: Value = match read_config(path)? {
        Some(text) => serde_json::from_str(text.trim_start_matches('\u{feff}'))
            .with_context(|| format!("Invalid JSON in {}", path.display()))?,
        None => json!({}),
    };
    let config_obj = config
        .as_object_mut()
        .context("MCP configuration must be an object")?;
    let servers = config_obj
        .entry("mcpServers")
        .or_insert_with(|| json!({}))
        .as_object_mut()
        .context("mcpServers must be an object")?;
    if let Some(existing) = servers.get(SERVER_NAME) {
        ensure!(
            existing.get("command") == entry.get("command")
                && existing.get("args") == entry.get("args"),
            "A different Dotlo server is already configured in {}",
            path.display()
        );
        return Ok(());
    }
    servers.insert(SERVER_NAME.into(), entry);
    write_config(path, |file| {
        serde_json::to_writer_pretty(&mut *file, &config)?;
        Ok(file.write_all(b"\n")?)
    })
}

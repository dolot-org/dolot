mod api;
mod install;
mod server;
mod storage;

use std::time::{Duration, Instant};

use anyhow::{Context, Result, bail, ensure};
use clap::{Args, Parser, Subcommand};
use reqwest::Url;

use crate::api::{Api, DeviceStatus, Grant, Scope, origin};

#[derive(Parser)]
#[command(version, about)]
struct Cli {
    #[command(subcommand)]
    command: Command,
}

#[derive(Subcommand)]
enum Command {
    /// Authorize a connection in your browser
    Login(Login),
    /// Authorize a connection and register Dotlo with detected local agents
    Install {
        #[command(flatten)]
        login: Login,
        /// Configure only a specific detected agent
        #[arg(long)]
        agent: Option<install::Target>,
        /// Register agents using your current connection or sign in later
        #[arg(long, conflicts_with_all = ["url", "read_only", "no_browser"])]
        no_login: bool,
    },
    /// Show the status of your connection
    Status,
    /// Revoke your connection and remove its local credential
    Logout,
    /// Start the MCP server over standard input and output
    Serve,
}

#[derive(Args)]
struct Login {
    /// HTTPS origin of your Dotlo instance, or reuse the saved origin
    #[arg(long, env = "DOTLO_URL")]
    url: Option<String>,
    /// Allow reading domains and DNS without making changes
    #[arg(long)]
    read_only: bool,
    /// Print the authorization URL without opening a browser
    #[arg(long)]
    no_browser: bool,
}

impl Login {
    fn origin(&self, saved: Option<&Grant>) -> Result<Url> {
        match (&self.url, saved) {
            (Some(url), _) => origin(url),
            (None, Some(grant)) => origin(grant.origin.as_str()),
            (None, None) => bail!("Set --url to the HTTPS origin of your Dotlo instance"),
        }
    }

    fn scope(&self) -> Scope {
        if self.read_only {
            Scope::Read
        } else {
            Scope::Manage
        }
    }
}

async fn login(api: &Api, options: Login, old: Option<Grant>) -> Result<()> {
    let origin = options.origin(old.as_ref())?;
    let scope = options.scope();
    let device = api.pairing(&origin, scope).await?;
    let page = origin.join("/mcp/authorize")?;
    eprintln!("Open {page} and enter {}", device.code);
    if !options.no_browser && open::that_detached(page.as_str()).is_err() {
        eprintln!("Open the URL above in your browser");
    }
    let deadline = Instant::now() + Duration::from_secs(device.expires_in.clamp(1, 600));
    let interval = Duration::from_secs(device.interval.clamp(3, 10));
    loop {
        let wait = interval.min(deadline.saturating_duration_since(Instant::now()));
        tokio::time::sleep(wait).await;
        if Instant::now() >= deadline {
            bail!("Pairing expired. Run dotlo-mcp login again");
        }
        match api.device_status(&origin, &device.token).await? {
            DeviceStatus::Pending => {}
            DeviceStatus::Approved {
                username,
                scope: approved_scope,
            } => {
                ensure!(
                    scope == approved_scope,
                    "Dotlo returned an unexpected permission scope"
                );
                let grant = Grant {
                    origin,
                    token: device.token,
                    username,
                    scope,
                };
                if let Err(error) = storage::save(&grant) {
                    let _ = api.revoke(&grant.origin, &grant.token).await;
                    return Err(error);
                }
                if let Some(old) = old
                    && api.revoke(&old.origin, &old.token).await.is_err()
                {
                    eprintln!(
                        "The previous connection could not be revoked. It can be revoked in your Dotlo account"
                    );
                }
                eprintln!(
                    "Connected as @{} with {} access",
                    grant.username, grant.scope
                );
                return Ok(());
            }
        }
    }
}

#[tokio::main]
async fn main() -> Result<()> {
    let cli = Cli::parse();
    let api = Api::new()?;
    match cli.command {
        Command::Login(options) => login(&api, options, storage::load()?).await?,
        Command::Install {
            login: options,
            agent,
            no_login,
        } => {
            let mut agents = install::detect()?;
            if let Some(target) = agent {
                agents.retain(|candidate| candidate.target() == target);
                ensure!(!agents.is_empty(), "The selected agent was not detected");
            }
            if !no_login {
                let saved = storage::load()?;
                let site = options.origin(saved.as_ref())?;
                let reusable = if let Some(grant) = &saved {
                    grant.origin == site
                        && (!options.read_only || grant.scope == Scope::Read)
                        && matches!(
                            api.device_status(&site, &grant.token).await,
                            Ok(DeviceStatus::Approved { .. })
                        )
                } else {
                    false
                };
                if !reusable {
                    login(&api, options, saved).await?;
                }
            }
            install::register(agents)?;
        }
        Command::Status => {
            let grant = storage::load()?.context("Run dotlo-mcp login --url <Dotlo URL> first")?;
            match api.device_status(&grant.origin, &grant.token).await? {
                DeviceStatus::Approved { username, scope } => {
                    println!(
                        "Connected to {} as @{} with {} access",
                        grant.origin, username, scope
                    );
                }
                DeviceStatus::Pending => bail!("Connection approval is pending"),
            }
        }
        Command::Logout => {
            if let Some(grant) = storage::load()? {
                api.revoke(&grant.origin, &grant.token).await?;
                storage::remove()?;
            }
            eprintln!("Signed out of Dotlo MCP");
        }
        Command::Serve => server::run(api).await?,
    }
    Ok(())
}

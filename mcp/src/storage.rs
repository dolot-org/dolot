use std::{
    fs,
    io::ErrorKind,
    path::{Path, PathBuf},
};

use anyhow::{Context, Result, ensure};
use tempfile::NamedTempFile;

use crate::api::Grant;

pub fn directory() -> Result<PathBuf> {
    if let Some(path) = std::env::var_os("DOTLO_MCP_HOME") {
        let path = PathBuf::from(path);
        ensure!(
            path.is_absolute(),
            "DOTLO_MCP_HOME must be an absolute directory path"
        );
        return Ok(path);
    }
    dirs::config_dir()
        .map(|path| path.join("dotlo-mcp"))
        .context("Could not locate your user configuration directory")
}

fn grant_path() -> Result<PathBuf> {
    Ok(directory()?.join("connection.json"))
}

pub fn prepare_directory() -> Result<PathBuf> {
    let path = directory()?;
    let mut builder = fs::DirBuilder::new();
    builder.recursive(true);
    #[cfg(unix)]
    {
        use std::os::unix::fs::DirBuilderExt;
        builder.mode(0o700);
    }
    builder
        .create(&path)
        .context("Could not create the Dotlo configuration directory")?;
    Ok(path)
}

pub fn load() -> Result<Option<Grant>> {
    let path = grant_path()?;
    match fs::read(&path) {
        Ok(bytes) => Ok(Some(
            serde_json::from_slice(&bytes).context("Invalid Dotlo connection file")?,
        )),
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(None),
        Err(error) => Err(error).context("Could not read the Dotlo connection file"),
    }
}

pub fn save(grant: &Grant) -> Result<()> {
    prepare_directory()?;
    replace(&grant_path()?, |file| {
        serde_json::to_writer(file, grant)?;
        Ok(())
    })
    .context("Could not save the Dotlo connection")
}

pub fn remove() -> Result<()> {
    match fs::remove_file(grant_path()?) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == ErrorKind::NotFound => Ok(()),
        Err(error) => Err(error).context("Could not remove the Dotlo connection file"),
    }
}

pub fn replace(path: &Path, write: impl FnOnce(&mut fs::File) -> Result<()>) -> Result<()> {
    let mut temp = NamedTempFile::new_in(path.parent().context("Missing parent directory")?)?;
    write(temp.as_file_mut())?;
    temp.as_file().sync_all()?;
    temp.persist(path)?;
    Ok(())
}

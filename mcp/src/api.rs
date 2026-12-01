use std::{fmt, time::Duration};

use anyhow::{Context, Result, bail, ensure};
use reqwest::{Client, Method, StatusCode, Url, redirect::Policy};
use serde::{Deserialize, Serialize, de::DeserializeOwned};
use serde_json::{Value, json};

#[derive(Clone, Copy, Deserialize, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum Scope {
    Read,
    Manage,
}

impl fmt::Display for Scope {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(match self {
            Self::Read => "read only",
            Self::Manage => "domain management",
        })
    }
}

#[derive(Deserialize, Serialize)]
pub struct Grant {
    pub origin: Url,
    pub token: String,
    pub username: String,
    pub scope: Scope,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Device {
    pub token: String,
    pub code: String,
    pub expires_in: u64,
    pub interval: u64,
}

#[derive(Deserialize)]
#[serde(tag = "status", rename_all = "lowercase")]
pub enum DeviceStatus {
    Pending,
    Approved { username: String, scope: Scope },
}

#[derive(Deserialize)]
struct ApiError {
    code: String,
    message: String,
}

pub fn origin(input: &str) -> Result<Url> {
    let url = Url::parse(input).context("Enter a Dotlo URL such as https://your-dotlo.example")?;
    ensure!(
        (url.scheme() == "https"
            || (url.scheme() == "http"
                && matches!(url.host_str(), Some("localhost" | "127.0.0.1" | "[::1]"))))
            && url.host_str().is_some()
            && url.username().is_empty()
            && url.password().is_none()
            && url.path() == "/"
            && url.query().is_none()
            && url.fragment().is_none(),
        "Use the HTTPS origin of your Dotlo instance or a local HTTP address"
    );
    Ok(url)
}

pub struct Api {
    client: Client,
}

impl Api {
    pub fn new() -> Result<Self> {
        Ok(Self {
            client: Client::builder()
                .redirect(Policy::none())
                .timeout(Duration::from_secs(25))
                .build()?,
        })
    }

    pub async fn pairing(&self, origin: &Url, scope: Scope) -> Result<Device> {
        self.request(
            origin,
            None,
            Method::POST,
            &["mcp", "device"],
            &[],
            Some(json!({ "scope": scope })),
        )
        .await
    }

    pub async fn device_status(&self, origin: &Url, token: &str) -> Result<DeviceStatus> {
        self.request(
            origin,
            Some(token),
            Method::GET,
            &["mcp", "device"],
            &[],
            None,
        )
        .await
    }

    pub async fn revoke(&self, origin: &Url, token: &str) -> Result<()> {
        self.request::<Value>(
            origin,
            Some(token),
            Method::DELETE,
            &["mcp", "device"],
            &[],
            None,
        )
        .await?;
        Ok(())
    }

    pub async fn request<T: DeserializeOwned>(
        &self,
        base: &Url,
        token: Option<&str>,
        method: Method,
        path: &[&str],
        params: &[(&str, &str)],
        body: Option<Value>,
    ) -> Result<T> {
        ensure!(
            path.iter().all(|part| {
                !part.is_empty()
                    && part
                        .bytes()
                        .all(|ch| ch.is_ascii_alphanumeric() || ch == b'-' || ch == b'_')
            }),
            "Use the IDs returned by Dotlo"
        );
        let mut url = origin(base.as_str())?;
        url.path_segments_mut()
            .expect("validated origin")
            .clear()
            .push("api")
            .extend(path);
        let mut request = self
            .client
            .request(method, url)
            .query(params)
            .header("accept-language", "en")
            .header("x-dotlo-client", "mcp");
        if let Some(token) = token {
            request = request.bearer_auth(token);
        }
        if let Some(body) = body {
            request = request.json(&body);
        }
        let response = request
            .send()
            .await
            .map_err(reqwest::Error::without_url)
            .context("Could not reach Dotlo")?;
        let status = response.status();
        if status.is_success() {
            return response
                .json()
                .await
                .map_err(reqwest::Error::without_url)
                .context("Dotlo returned an invalid response");
        }
        if let Ok(error) = response.json::<ApiError>().await {
            bail!("{} ({})", error.message, error.code);
        }
        if status == StatusCode::NOT_FOUND {
            bail!("Dotlo endpoint unavailable (404). Check the instance URL and its MCP support");
        }
        bail!("Dotlo returned HTTP {}", status.as_u16())
    }
}

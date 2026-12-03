use base64::{engine::general_purpose::STANDARD, Engine};
use reqwest::{multipart, redirect::Policy};
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::{sync::OnceLock, time::Duration};

const RESPONSE_LIMIT: usize = 256 * 1024;
const AUDIO_LIMIT: usize = 2 * 1024 * 1024;

#[derive(Deserialize)]
struct Provider {
    id: String,
    url: String,
    protocol: Option<String>,
    transcription: Option<String>,
}

#[derive(Deserialize)]
pub(crate) struct Input {
    provider: String,
    key: String,
    operation: String,
    endpoint: Option<String>,
    auth: Option<String>,
    payload: Option<Value>,
    mime: Option<String>,
    audio: Option<String>,
}

#[derive(Serialize)]
pub(crate) struct Output {
    status: u16,
    body: String,
}

impl Output {
    fn failure(status: u16) -> Self {
        Self { status, body: String::new() }
    }
}

fn client() -> Result<&'static reqwest::Client, u16> {
    static CLIENT: OnceLock<Result<reqwest::Client, reqwest::Error>> = OnceLock::new();
    CLIENT
        .get_or_init(|| {
            reqwest::Client::builder()
                .https_only(true)
                .redirect(Policy::none())
                .connect_timeout(Duration::from_secs(10))
                .timeout(Duration::from_secs(35))
                .build()
        })
        .as_ref()
        .map_err(|_| 502)
}

fn provider(id: &str) -> Option<&'static Provider> {
    static PROVIDERS: OnceLock<Vec<Provider>> = OnceLock::new();
    PROVIDERS
        .get_or_init(|| {
            serde_json::from_str(include_str!("../../dist/ai-services.json"))
                .expect("invalid bundled AI provider configuration")
        })
        .iter()
        .find(|provider| provider.id == id)
}

fn audio_part(input: &Input) -> Result<multipart::Part, u16> {
    let mime = input.mime.as_deref().ok_or(400u16)?;
    let extension = match mime {
        "audio/webm" => "webm",
        "audio/mp4" => "m4a",
        "audio/ogg" => "ogg",
        "audio/wav" => "wav",
        "audio/mpeg" => "mp3",
        _ => return Err(400),
    };
    let encoded = input.audio.as_deref().ok_or(400u16)?;
    if encoded.len() > AUDIO_LIMIT.div_ceil(3) * 4 {
        return Err(413);
    }
    let bytes = STANDARD.decode(encoded).map_err(|_| 400u16)?;
    if bytes.is_empty() || bytes.len() > AUDIO_LIMIT {
        return Err(413);
    }
    multipart::Part::bytes(bytes)
        .file_name(format!("reply.{extension}"))
        .mime_str(mime)
        .map_err(|_| 400)
}

fn custom_target(input: &Input) -> Result<(reqwest::Url, &'static str), u16> {
    if input.operation != "chat" {
        return Err(400);
    }
    let endpoint = input.endpoint.as_deref().ok_or(400u16)?;
    if endpoint.len() > 600
        || !endpoint.get(..8).is_some_and(|prefix| prefix.eq_ignore_ascii_case("https://"))
        || endpoint.bytes().any(|byte| byte <= 32 || matches!(byte, 127 | b'\\' | b'?' | b'#'))
    {
        return Err(400);
    }
    let url = reqwest::Url::parse(endpoint).map_err(|_| 400u16)?;
    if url.scheme() != "https"
        || url.host_str().is_none()
        || !url.username().is_empty()
        || url.password().is_some()
        || url.port() == Some(0)
        || !url.path().ends_with("/chat/completions")
    {
        return Err(400);
    }
    let auth = match input.auth.as_deref() {
        Some("bearer") => "bearer",
        Some("x-api-key") => "x-api-key",
        Some("api-key") => "api-key",
        _ => return Err(400),
    };
    Ok((url, auth))
}

async fn forward(input: Input) -> Result<Output, u16> {
    let provider = provider(&input.provider).ok_or(400u16)?;
    if input.key.is_empty() || input.key.len() > 512 || !input.key.bytes().all(|b| b.is_ascii_graphic()) {
        return Err(400);
    }

    let custom = if provider.id == "custom" {
        Some(custom_target(&input)?)
    } else {
        None
    };
    let request = match input.operation.as_str() {
        "chat" => {
            let payload = input.payload.as_ref().filter(|p| p.is_object()).ok_or(400u16)?;
            if payload.to_string().len() > 32 * 1024 {
                return Err(413);
            }
            let client = client()?;
            match &custom {
                Some((url, _)) => client.post(url.clone()).json(payload),
                None => client.post(&provider.url).json(payload),
            }
        }
        "transcribe" => {
            let url = provider.transcription.as_deref().ok_or(400u16)?;
            let form = multipart::Form::new()
                .text("model", "gpt-4o-mini-transcribe")
                .text("language", "en")
                .part("file", audio_part(&input)?);
            client()?.post(url).multipart(form)
        }
        _ => return Err(400),
    };
    let request = if provider.protocol.as_deref() == Some("anthropic") {
        request
            .header("x-api-key", input.key)
            .header("anthropic-version", "2023-06-01")
    } else if let Some((_, auth @ ("x-api-key" | "api-key"))) = custom {
        request.header(auth, input.key)
    } else {
        request.bearer_auth(input.key)
    };
    let mut response = request.header("accept", "application/json").send().await
        .map_err(|error| if error.is_timeout() { 504u16 } else { 502u16 })?;
    let status = response.status().as_u16();
    if !response.status().is_success() {
        return Ok(Output::failure(status));
    }
    let mut bytes = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(|_| 502u16)? {
        if bytes.len() + chunk.len() > RESPONSE_LIMIT {
            return Err(502);
        }
        bytes.extend_from_slice(&chunk);
    }
    let body = String::from_utf8(bytes).map_err(|_| 502u16)?;
    Ok(Output { status, body })
}

#[tauri::command]
pub(crate) async fn ai_request(window: tauri::WebviewWindow, input: Input) -> Output {
    if window.label() != "main" || !window.url().is_ok_and(|url| crate::app_origin(&url)) {
        return Output::failure(403);
    }
    forward(input).await.unwrap_or_else(Output::failure)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn gateway(endpoint: &str, auth: &str, operation: &str) -> Input {
        Input {
            provider: "custom".into(),
            key: "fixture-key".into(),
            operation: operation.into(),
            endpoint: Some(endpoint.into()),
            auth: Some(auth.into()),
            payload: None,
            mime: None,
            audio: None,
        }
    }

    #[test]
    fn custom_gateway_keeps_company_host_port_and_chat_path() {
        let endpoint = "https://ai.company.test:9443/openai/v1/chat/completions";
        for auth in ["bearer", "x-api-key", "api-key"] {
            let (url, selected) = custom_target(&gateway(endpoint, auth, "chat")).unwrap();
            assert_eq!(url.as_str(), endpoint);
            assert_eq!(selected, auth);
        }
    }

    #[test]
    fn custom_gateway_rejects_http_embedded_credentials_and_other_operations() {
        for endpoint in [
            "http://ai.company.test/v1/chat/completions",
            "https://user:pass@ai.company.test/v1/chat/completions",
            "https://ai.company.test/v1/chat/completions?key=x",
            "https://ai.company.test:0/v1/chat/completions",
            "https://ai.company.test/v1/responses",
        ] {
            assert_eq!(custom_target(&gateway(endpoint, "bearer", "chat")), Err(400));
        }
        let endpoint = "https://ai.company.test/v1/chat/completions";
        assert_eq!(custom_target(&gateway(endpoint, "cookie", "chat")), Err(400));
        assert_eq!(custom_target(&gateway(endpoint, "bearer", "transcribe")), Err(400));
    }
}

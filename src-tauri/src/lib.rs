use serde::Serialize;
use thiserror::Error;

const TCMB_TODAY_URL: &str = "https://www.tcmb.gov.tr/kurlar/today.xml";

#[derive(Debug, Error)]
enum AppError {
    #[error("TCMB request failed: {0}")]
    Request(String),
}

impl Serialize for AppError {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: serde::ser::Serializer,
    {
        serializer.serialize_str(&self.to_string())
    }
}

#[tauri::command]
async fn fetch_tcmb_today_xml() -> Result<String, AppError> {
    let response = reqwest::get(TCMB_TODAY_URL)
        .await
        .map_err(|error| AppError::Request(error.to_string()))?;

    if !response.status().is_success() {
        return Err(AppError::Request(format!(
            "unexpected status {}",
            response.status()
        )));
    }

    response
        .text()
        .await
        .map_err(|error| AppError::Request(error.to_string()))
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_clipboard_manager::init())
        .invoke_handler(tauri::generate_handler![fetch_tcmb_today_xml])
        .run(tauri::generate_context!())
        .expect("failed to run application");
}

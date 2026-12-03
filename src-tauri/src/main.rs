#![cfg_attr(all(not(debug_assertions), target_os = "windows"), windows_subsystem = "windows")]

mod ai;
mod legacy;

use tauri::{
    webview::{NewWindowResponse, PermissionKind, PermissionResponse},
    Manager, Url, WebviewWindowBuilder,
};

fn app_origin(url: &Url) -> bool {
    matches!(
        (url.scheme(), url.host_str()),
        ("tauri", Some("localhost")) | ("https", Some("tauri.localhost"))
    ) && url.username().is_empty() && url.password().is_none() && url.port().is_none()
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![ai::ai_request])
        .setup(|app| {
            let progress = app.path().config_dir().ok().and_then(|root| {
                match legacy::read_progress(&root) {
                    Ok(progress) => Some(progress),
                    Err(error) => {
                        eprintln!("Unable to migrate the previous app's progress: {error}");
                        None
                    }
                }
            });
            let mut initialize = format!(
                "window.LICENSE_TEXT = {};",
                serde_json::to_string(concat!(
                    include_str!("../../LICENSE"),
                    "\n\n",
                    include_str!("../../dist/licenses/notices.txt")
                ))?
            );
            if let Some(progress) = progress.filter(|progress| !progress.is_empty()) {
                initialize.push_str(&format!(
                    r#"try {{
                        const migrated = 'soundsprout.desktop.migrated.v1';
                        if (!localStorage.getItem(migrated)) {{
                            for (const [key, value] of Object.entries({})) {{
                                if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
                            }}
                            localStorage.setItem(migrated, '1');
                        }}
                    }} catch {{}}"#,
                    serde_json::to_string(&progress)?
                ));
            }

            WebviewWindowBuilder::from_config(app, &app.config().app.windows[0])?
                .initialization_script(initialize)
                .on_navigation(app_origin)
                .on_new_window(|url, _| {
                    if url.scheme() == "https" && !app_origin(&url)
                        && url.username().is_empty() && url.password().is_none()
                    {
                        let _ = open::that(url.as_str());
                    }
                    NewWindowResponse::Deny
                })
                .on_permission_request(|view, kind| {
                    if matches!(kind, PermissionKind::Microphone) && view.url().is_ok_and(|url| app_origin(&url)) {
                        PermissionResponse::Default
                    } else {
                        PermissionResponse::Deny
                    }
                })
                .build()?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("unable to start SoundSprout");
}

use rusty_leveldb::{Options, DB};
use std::collections::BTreeMap;
use std::error::Error;
use std::fs;
use std::io;
use std::path::Path;
use std::time::SystemTime;

const PROGRESS_KEYS: &[&str] = &[
    "soundsprout.zh.v1",
    "soundsprout.zh.writing.v1",
    "soundsprout.zh.typing.v1",
    "soundsprout.zh.picture-sentence.v1",
    "soundsprout.zh.listen-reply.v1",
    "soundsprout.zh.daily-practice.v1",
];

type Progress = BTreeMap<String, String>;

pub fn read_progress(config_dir: &Path) -> Result<Progress, Box<dyn Error>> {
    for profile in ["声芽英语", "SoundSprout", "soundsprout-english"] {
        let db_dir = config_dir.join(profile).join("Local Storage").join("leveldb");
        match db_dir.join("CURRENT").try_exists() {
            Ok(false) => continue,
            Ok(true) => {
                let progress = read_database(&db_dir)?;
                if !progress.is_empty() {
                    return Ok(progress);
                }
            }
            Err(error) => return Err(error.into()),
        }
    }
    Ok(Progress::new())
}

fn read_database(source: &Path) -> Result<Progress, Box<dyn Error>> {
    // Even a read through LevelDB may write a recovery log, so open a private snapshot.
    let copy = tempfile::tempdir()?;
    let files = database_files(source)?;
    for name in files.keys() {
        fs::copy(source.join(name), copy.path().join(name))?;
    }
    if files != database_files(source)? {
        return Err(io::Error::other("The previous app's storage changed during migration").into());
    }
    let mut db = DB::open(copy.path(), Options { create_if_missing: false, ..Default::default() })?;
    let snapshot = db.get_snapshot();
    let mut progress = Progress::new();
    for &key in PROGRESS_KEYS {
        let encoded_key = format!("_soundsprout://app\0\x01{key}");
        if let Some(bytes) = db.get_at(&snapshot, encoded_key.as_bytes())? {
            let value = decode_storage_string(&bytes)?;
            let _: serde_json::Value = serde_json::from_str(&value)?;
            progress.insert(key.to_owned(), value);
        }
    }
    Ok(progress)
}

fn database_files(dir: &Path) -> io::Result<BTreeMap<String, (u64, SystemTime)>> {
    let mut files = BTreeMap::new();
    for entry in fs::read_dir(dir)? {
        let entry = entry?;
        let Ok(name) = entry.file_name().into_string() else { continue };
        let numbered = |value: &str| !value.is_empty() && value.bytes().all(|byte| byte.is_ascii_digit());
        let is_database_file = name == "CURRENT"
            || name.strip_prefix("MANIFEST-").is_some_and(numbered)
            || [".log", ".ldb", ".sst"].into_iter().any(|suffix| name.strip_suffix(suffix).is_some_and(numbered));
        if is_database_file && entry.file_type()?.is_file() {
            let metadata = entry.metadata()?;
            files.insert(name, (metadata.len(), metadata.modified()?));
        }
    }
    Ok(files)
}

fn decode_storage_string(bytes: &[u8]) -> Result<String, Box<dyn Error>> {
    // Chromium prefixes localStorage strings with 1 for Latin-1 or 0 for UTF-16LE.
    match bytes.split_first() {
        Some((&1, payload)) => Ok(payload.iter().copied().map(char::from).collect()),
        Some((&0, payload)) if payload.len() % 2 == 0 => {
            let units: Vec<_> = payload.chunks_exact(2).map(|pair| u16::from_le_bytes([pair[0], pair[1]])).collect();
            Ok(String::from_utf16(&units)?)
        }
        _ => Err(io::Error::new(io::ErrorKind::InvalidData, "Unknown localStorage encoding").into()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn copies_known_keys_from_the_old_origin_without_modifying_the_profile() {
        let base = tempfile::tempdir().unwrap();
        let dir = base.path().join("声芽英语/Local Storage/leveldb");
        fs::create_dir_all(&dir).unwrap();
        let mut db = DB::open(&dir, Options::default()).unwrap();
        let note = r#"{"notes":{"p1_0":"船头的小羊 🐑"}}"#;
        let mut utf16 = vec![0];
        utf16.extend(note.encode_utf16().flat_map(u16::to_le_bytes));
        db.put(b"_soundsprout://app\0\x01soundsprout.zh.v1", &utf16).unwrap();
        db.put(b"_soundsprout://app\0\x01soundsprout.zh.typing.v1", b"\x01[]").unwrap();
        db.put(b"_soundsprout://app\0\x01unrelated", b"\x01[]").unwrap();
        db.close().unwrap();
        let original_files = database_files(&dir).unwrap();

        let progress = read_progress(base.path()).unwrap();
        assert_eq!(progress.len(), 2);
        assert_eq!(progress["soundsprout.zh.v1"], note);
        assert_eq!(progress["soundsprout.zh.typing.v1"], "[]");
        assert_eq!(database_files(&dir).unwrap(), original_files);
    }
}

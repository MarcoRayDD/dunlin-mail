#[cfg(not(windows))]
fn main() {
    tauri_build::build();
}

#[cfg(windows)]
fn main() -> Result<(), Box<dyn std::error::Error>> {
    use std::{collections::BTreeMap, env, fs, path::PathBuf};
    use tauri_utils::acl::{self, build, manifest::Manifest};

    println!("cargo:rerun-if-env-changed=TAURI_CONFIG");
    for path in [
        "app.rc",
        "app.manifest",
        "../assets/branding/dunlin-mail-icon.ico",
        "tauri.conf.json",
        "../package.json",
        "capabilities",
    ] {
        println!("cargo:rerun-if-changed={path}");
    }

    // Windows builds use the project's static resource script and Cargo version.
    let version = [
        concat!("MAJOR=", env!("CARGO_PKG_VERSION_MAJOR")),
        concat!("MINOR=", env!("CARGO_PKG_VERSION_MINOR")),
        concat!("PATCH=", env!("CARGO_PKG_VERSION_PATCH")),
        concat!("APP_VERSION=\"", env!("CARGO_PKG_VERSION"), "\""),
    ];
    embed_resource::compile_for_everything("app.rc", version)
        .manifest_required()
        .expect("无法编译 Windows 应用资源");

    // generate_context! resolves the window capabilities against these plugin manifests.
    let out = PathBuf::from(env::var_os("OUT_DIR").unwrap());
    let mut scopes = build::read_global_scope_schemas()?;
    let mut manifests = BTreeMap::new();
    for (name, permissions) in build::read_permissions()? {
        let manifest = Manifest::new(permissions, scopes.remove(&name));
        manifests.insert(name, manifest);
    }
    let capabilities = build::parse_capabilities("./capabilities/**/*")?;
    fs::write(
        out.join(acl::ACL_MANIFESTS_FILE_NAME),
        serde_json::to_vec(&manifests)?,
    )?;
    fs::write(
        out.join(acl::CAPABILITIES_FILE_NAME),
        serde_json::to_vec(&capabilities)?,
    )?;
    Ok(())
}

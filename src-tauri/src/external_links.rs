// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
/// Fixed project destinations used by the UI. Never accept arbitrary browser URLs.
pub fn is_allowed(address: &str) -> bool {
    matches!(address,
        "https://github.com/NeverSinkDev/NeverSink-Filter-for-PoE2"
        | "https://github.com/KenSnyderCode/Path-of-Filter"
        | "https://discord.gg/9kdv7sntmn"
        | "https://github.com/Nicolayka/Exile-Compass"
        | "https://github.com/Nicolayka/Exile-Compass/releases/latest"
        | "https://github.com/Nicolayka/Exile-Compass/issues/1"
        | "https://github.com/Lailloken/Exile-UI"
    )
}

# Security Architecture & Vulnerability Disclosure

**Format Relay** is engineered by **CODE & CHAOS** around a strict local-first, zero-telemetry architecture so your files never leave your computer.

---

## 1. Local-First & Zero-Telemetry Architecture

- **100% Offline Conversions:** All built-in image, PDF, Office Open XML, HWPX, spreadsheet, CAD, 3D model, geospatial, subtitle, font, data, and archive pipelines execute locally inside your Windows user session.
- **Zero Cloud Uploads & Zero Accounts:** Format Relay never uploads source files, filenames, folder paths, or converted results to remote studio servers, and never requires account registration.
- **Zero Analytics or Tracking:** There are no analytics SDKs, crash-reporting beacons, ad networks, or background telemetry collectors anywhere in the application.

### Local Storage Locations

Format Relay stores configuration, presets, wheel profiles, conversion history, optional downloaded engines, and diagnostic logs strictly inside your local profile directory:

- **Windows Default Directory:** `%APPDATA%\Format Relay\`
  - `settings.json` - User preferences, Format Wheel triggers, Watch Folders, and Format Field toggles
  - `presets.json` - Built-in and custom user conversion presets
  - `profiles.json` - Format Wheel slice assignments and extension rules
  - `history.json` - Local recent conversions list (can be disabled or cleared in **General**)
  - `engines\` - Optional user-requested tools (such as FFmpeg, LibreOffice, Pandoc, Ghostscript, Calibre, Tesseract)
  - `logs\` - Local startup and conversion diagnostics written solely on-device
- **Isolation Override:** Setting `FORMAT_RELAY_DATA_DIR` redirects all per-user data and logs to an isolated folder.

### Network Calls Made by Format Relay (Strict Scope)

Format Relay opens outbound HTTPS connections **only** when explicitly needed by a user action or user-enabled setting:

1. **Optional Conversion Engine Installs (`Settings > Engines`):** Downloads pinned official releases verified against SHA-256 hashes declared in [`engines.json`](./src/src/FormatRelay.Engines/Infrastructure/engines.json).
2. **Browser Drag-and-Drop (`Drop straight from browser`):** Downloads only the explicit image or file URL dragged by the user directly into Format Relay, rejecting executables, installers, and HTML login pages.
3. **Standalone Update Check (`Setup` / `Portable` builds only):** Queries GitHub Releases (`releases/latest`) when **Check for updates automatically** is enabled.
   - **Microsoft Store Package Isolation:** When installed from the Microsoft Store (detected via `GetCurrentPackageFullName` or compiled with `-p:FormatRelayStore=true`), external `.exe` update checks and downloads are completely disabled so all updates are handled and signed exclusively by the Microsoft Store.

---

## 2. Verified OS Permissions & Capabilities

| Capability / Integration | Why Format Relay Requests It | Scope Control |
| :--- | :--- | :--- |
| **`runFullTrust` (Desktop App)** | Runs local .NET 10 / Win32 desktop hooks (`SharpHook`), invokes local conversion binaries (`rhwp`, `7z.exe`, user tools), and reads/writes user-selected source and output folders. | Runs at standard user (`mediumIL`) privileges; users are warned if launched elevated. |
| **Global Input Hook (`SharpHook`)** | Detects user-configured modifier + drag triggers (`Left Shift + Drag`) on the desktop or in File Explorer to open the Format Wheel at the cursor. | Can be paused anytime from the system tray or customized in **Shortcuts**. |
| **File Explorer Selection COM** | Reads selected file paths in the active File Explorer window (`Shell.Application`) when a keyboard shortcut is pressed. | Triggered only when the user invokes their configured selection shortcut. |
| **Optional Windows 11 Explorer Menu** | Registers the per-app sparse COM shell extension (`FormatRelayExplorerMenu.dll`) for `"Convert with Format Relay"`. | Opt-in in **General Settings** and removable cleanly inside the app. |
| **Startup Entry (`HKCU\...\Run`)** | Optional launch in tray (`--background`) when signing into Windows. | Controlled strictly by the toggle in **General Settings**. |

---

## 3. Binary Integrity Verification

Verify every Format Relay build before running:

- **Microsoft Store (`Store ID: 9PNJ3M6NBJN7`):** Signed and verified automatically by Microsoft Store (`Package Family Name: CODECHAOS.FormatRelay_e5b51hmv4rzx2`).
- **Official Portal Checksums:** Every standalone Windows release publishes `FormatRelay-<version>-SHA256SUMS.txt` alongside official builds on the Official Portal (`https://formatrelay.codeandchaos.dpdns.org/`).

Compare local file hashes in Windows PowerShell:

```powershell
Get-FileHash .\FORMAT_RELAY_2.0.0_Setup.exe -Algorithm SHA256
```

Standalone in-app updates verify both **SHA-256 hash parity** and **Authenticode publisher match** before launching any update package.

---

## 4. Reporting a Security Vulnerability

If you discover a security bug, path-handling flaw, parser crash on crafted files, or signature issue:

1. **Do not** open a public GitHub issue with exploit details.
2. Email **CODE & CHAOS** privately at **`codeandchaos.studio@gmail.com`** with:
   - Subject line: `[SECURITY] Format Relay - <short summary>`
   - App version (`v2.0.0` or newer) and Windows build
   - Reproduction steps or sample crafted input triggering the issue
3. Our three-developer core team acknowledges security reports within **48 hours** and ships fixes across both the Official Portal and Microsoft Store channels once verified.

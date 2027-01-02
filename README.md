<p align="center">
  <img src="./docs/media/repo-banner.png" width="760" alt="Format Relay by CODE & CHAOS - Every file. Ready for what's next." />
</p>

<h1 align="center">Format Relay</h1>

<p align="center">
  <strong>Every file. Ready for what's next.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-v2.0.0-EA4122?style=flat-square&labelColor=272321" alt="Version v2.0.0" />
  <img src="https://img.shields.io/badge/Platform-Windows_10_%7C_11_(x64)-C84435?style=flat-square&labelColor=272321" alt="Platform Windows 10 and 11 x64" />
  <img src="https://img.shields.io/badge/Price-%240.00_Forever-0F7A5A?style=flat-square&labelColor=272321" alt="Price Free Forever" />
  <img src="https://img.shields.io/badge/Storage-Local--First-F3E9D8?style=flat-square&labelColor=272321" alt="Storage Local-First" />
  <img src="https://img.shields.io/badge/Telemetry-Zero-F3E9D8?style=flat-square&labelColor=272321" alt="Telemetry Zero" />
  <img src="https://img.shields.io/badge/License-View--Only_Source-EA4122?style=flat-square&labelColor=272321" alt="License View-Only Source" />
</p>

<p align="center">
  <a href="https://formatrelay.codeandchaos.dpdns.org/">
    <img src="./docs/media/badge-official-portal.svg" height="50" alt="Get Format Relay on the Official Portal" />
  </a>
  &nbsp;
  <a href="https://apps.microsoft.com/detail/9PNJ3M6NBJN7">
    <img src="./docs/media/badge-microsoft-store.svg" height="50" alt="Download from the Microsoft Store" />
  </a>
</p>

---

<p align="center">
  <img src="./docs/media/format-wheel-demo.gif" width="760" alt="Format Relay cursor Format Wheel demo showing Shift plus Drag conversion and Tab face flip" />
</p>

<p align="center">
  <em>Hold Shift and drag files in Explorer or onto the drop zone to open the radial Format Wheel under your cursor, press Tab to flip faces, and release to convert locally.</em>
</p>

---

## Why Format Relay

Most file converters break your focus with browser tabs, slow upload queues, file size caps, and unknown servers handling private documents.

**Format Relay** keeps everything on your own Windows PC:

- **Convert right where your cursor already is:** Hold `Left Shift` and drag selected files on your desktop or in File Explorer to bloom the radial **Format Wheel** at your pointer. Aim at a target format and release.
- **No waiting, no cloud queue:** Native `.NET 10` conversion engines run offline across 276 supported formats and write output files right beside your original files or into your chosen folder.
- **Edit before you convert:** Straighten slanted photos with perspective crop, pixelate or blur private regions, reorder PDF pages, inspect spreadsheet print breaks, or trim multi-cut video clips without opening separate apps.

---

## Core Capabilities

<table>
  <tr>
    <td width="52%" valign="top">
      <h3>Cursor Format Wheel &amp; Front/Back Faces</h3>
      <ul>
        <li><strong>Shift + Drag Anywhere:</strong> Summon the wheel directly over File Explorer, Desktop, or alternative file managers.</li>
        <li><strong>Tab Face Flip:</strong> Put everyday formats on the Front face and editing presets or Preset Groups on the Back face.</li>
        <li><strong>Browser Drag Support:</strong> Drag images or direct file links out of Chrome, Edge, or Firefox straight onto the wheel.</li>
        <li><strong>Format Fields Toggle:</strong> Hide specialist categories (CAD, 3D, Geospatial, Fonts, Legacy) until you need them.</li>
      </ul>
    </td>
    <td width="48%" align="center" valign="middle">
      <img src="./docs/media/screen-format-wheel.png" width="100%" alt="Format Relay Format Wheel Customizer screen" />
    </td>
  </tr>
  <tr>
    <td width="48%" align="center" valign="middle">
      <img src="./docs/media/watch-folders-demo.gif" width="100%" alt="Format Relay Watch Folders background conversion queue demo" />
    </td>
    <td width="52%" valign="top">
      <h3>Watch Folders &amp; Batch Rename Rules</h3>
      <ul>
        <li><strong>Automatic Background Queue:</strong> Drop files into watched directories and Format Relay converts them once file writes finish.</li>
        <li><strong>Flexible File Routing:</strong> Keep originals in place or archive them automatically into an <code>originals</code> subfolder.</li>
        <li><strong>Custom Naming Recipes:</strong> Build filename patterns using date, preset, index, text replacements, and live output previews.</li>
        <li><strong>Built-In CLI Support:</strong> Run folder watchers or batch conversions directly via <code>format-relay</code> on the command line.</li>
      </ul>
    </td>
  </tr>
</table>

### Built-In Workspaces & Supported Format Matrix

| Workspace / Category | Supported Formats & Operations | Execution |
| :--- | :--- | :--- |
| **Images & Camera RAW** | `PNG`, `JPG`, `WEBP`, `AVIF`, `HEIC`, `TIFF`, `BMP`, `ICO`, `JXL`, `PSD`, `RAW` (`CR2`/`NEF`/`ARW`/`DNG`), aspect + perspective crop, pixelate/blur redaction, transparency trim | Built-in offline (`Magick.NET` + `WIC`) |
| **PDF & Spreadsheets** | Merge, split, compress, reorder/rotate pages, password protection, PDF tables to `XLSX`, `Spreadsheet Print Studio` exact page breaks (`XLSX`, `XLS`, `ODS`, `CSV`, `TSV`) | Built-in offline (`PDFsharp`, `PDFium`, `Ooxml`) |
| **Documents & E-Books** | `DOCX`, `DOCM`, `HWP` / `HWPX`, `EPUB`, `KEPUB`, `FB2`, `CBZ`, `CBR`, `Markdown`, `HTML`, `EML`, `MSG`, `OFD` | Built-in offline + bundled `rhwp` + optional `LibreOffice` / `Pandoc` / `Calibre` |
| **Video, Audio & Subtitles** | Trim/cut multi-segment timelines, remove silence, add background audio (`MP4`, `MOV`, `MKV`, `WEBM`, `MP3`, `WAV`, `FLAC`, `OPUS`, `AAC`, `SRT`, `ASS`, `VTT`, `SMI`) | Optional on-demand `FFmpeg` & `Whisper` or user copy |
| **CAD, 3D, Maps & Fonts** | `DWG` <-> `DXF`, `GLB`/`glTF`/`STL`/`OBJ`/`3MF`/`PLY`/`FBX`, pictures to 3D relief, `GeoJSON`/`KML`/`KMZ`/`GPX`/`Shapefile`, `TTF`/`OTF`/`WOFF`/`WOFF2`, `7z`/`ZIP`/`RAR` | Built-in offline + bundled `7-Zip` |

---

## App Screenshot Gallery

<p align="center">
  <img src="./docs/media/screen-home.png" width="48%" alt="Format Relay Home Drop Zone" />
  &nbsp;
  <img src="./docs/media/screen-clip-editor.png" width="48%" alt="Format Relay Built-In Video Clip Editor" />
</p>

<details>
<summary><strong>Inspect Additional App Screens (Watch Folders, Ergonomics, Engines, Presets, Fields)</strong></summary>
<br />
<p align="center">
  <img src="./docs/media/screen-watch-folders.png" width="48%" alt="Format Relay Watch Folders screen" />
  &nbsp;
  <img src="./docs/media/screen-ergonomics.png" width="48%" alt="Format Relay Ergonomics controls and Warm Cream & Flame preview" />
</p>
<p align="center">
  <img src="./docs/media/screen-presets.png" width="48%" alt="Format Relay Presets editor" />
  &nbsp;
  <img src="./docs/media/screen-engines.png" width="48%" alt="Format Relay Conversion Engines manager" />
</p>
<p align="center">
  <img src="./docs/media/screen-fields.png" width="48%" alt="Format Relay Format Fields toggle list" />
</p>
</details>

---

## Get the App

Choose your preferred verified distribution channel:

<p align="center">
  <a href="https://formatrelay.codeandchaos.dpdns.org/">
    <img src="./docs/media/badge-official-portal.svg" height="50" alt="Get Format Relay on the Official Portal" />
  </a>
  &nbsp;
  <a href="https://apps.microsoft.com/detail/9PNJ3M6NBJN7">
    <img src="./docs/media/badge-microsoft-store.svg" height="50" alt="Download from the Microsoft Store" />
  </a>
</p>

- **Windows 10 / 11 (x64):** Available via the **Microsoft Store** (Store-signed, Store-managed automatic updates) and the **Official Product Portal** (`https://formatrelay.codeandchaos.dpdns.org/`).

---

## Developer Verification & Specs

<details>
<summary><strong>Technical Architecture, Solution Modules & Local Storage Paths</strong></summary>

### Architecture Overview

- **Runtime & UI Layer:** `.NET 10` (`net10.0`), `C#`, **Avalonia UI** + Skia rendering in Warm Cream & Flame (`#F4EEE0`, `#FAF8EC`, `#FFFFFF`, `#1A1915`, `#EA4122`).
- **Solution Modules (`src/src/`):**
  - `FormatRelay.Core` - `FormatRegistry` (276 format definitions), `FormatFields`, `JobQueue`, `UserDataStore`, `FolderWatcher`, presets, profiles, and JSON source-generation contexts.
  - `FormatRelay.Engines` - Offline conversion implementations (images, PDF, spreadsheets, OOXML, OFD, CAD, 3D, geospatial, subtitles, fonts, archives) + SHA-256 verified engine downloader (`engines.json`).
  - `FormatRelay.Platform.Windows` - Win32 input/foreground integration, Explorer selection COM reader, Recycle Bin undo handler, Windows 11 sparse package registration (`FormatRelayExplorerMenu.msix`), and Microsoft Store container detection (`StorePackage.IsPackaged()`).
  - `FormatRelay.App` - Desktop window command deck, radial Format Wheel HUD, built-in Crop/Hide/PDF/Spreadsheet/Clip editors, and 18+ localized dictionaries (including RTL Arabic).
  - `FormatRelay.Cli` - Command-line runner (`format-relay`) bundled alongside the desktop executable.
  - `FormatRelay.Setup` - Self-contained custom Windows installer/uninstaller keeping settings and engines intact on updates.

### Local Storage & Zero-Telemetry Proof

- **Per-User Data Folder (Windows):** `%APPDATA%\Format Relay\` (`settings.json`, `presets.json`, `profiles.json`, `history.json`, `engines\`, `logs\`).
- **Store Container Behavior:** When packaged via MSIX or `-p:FormatRelayStore=true`, `UpdateService.StoreManaged` disables external installer update checks and downloads so Microsoft Store handles updates exclusively.
- **No Analytics SDKs:** Zero background telemetry endpoints; network calls occur only for user-requested engine downloads, dragged browser URLs, or standalone update checks.

</details>

### Supported Platforms

| Platform | Architecture | Availability | Delivery Channel |
| :--- | :--- | :--- | :--- |
| **Windows 10 / 11** | `x64` (17763.0+) | **Available (`v2.0.0`)** | [Microsoft Store](https://apps.microsoft.com/detail/9PNJ3M6NBJN7) & [Official Portal](https://formatrelay.codeandchaos.dpdns.org/) |
| **macOS** | Apple Silicon / Intel | *In Development* | Planned via Official Portal |
| **Linux** | `x64` / `arm64` | *In Development* | Planned via Official Portal |
| **Android** | ARM64 | Not Applicable | Desktop Suite Only |

---

## View-Only Source Transparency

> [!NOTE]
> **Open Inspection for Trust & Verification:** This source repository is published publicly so developers, security auditors, and end users can inspect Format Relay's offline conversion pipelines, local storage layout, and zero-telemetry design firsthand.

> [!IMPORTANT]
> **Store-Signed & Checksum Verified:** Official Windows builds are delivered exclusively through the Microsoft Store (`9PNJ3M6NBJN7`) and the Official Product Portal (`https://formatrelay.codeandchaos.dpdns.org/`), accompanied by SHA-256 verification manifests.

> [!WARNING]
> **Prohibited Actions:** Cloning (`git clone`), forking, mirroring, scraping, repackaging, modifying, commercializing, or redistributing any code or assets from this repository is strictly prohibited. Only verified CODE & CHAOS studio owners hold clone and fork access.

> [!CAUTION]
> **Official Releases Only:** Never run unofficial builds or third-party re-uploads claiming to package Format Relay. Verify integrity or install directly through the Official Portal or Microsoft Store.

---

## Documentation & Policies

- **License Terms:** [`LICENSE`](./LICENSE) (CODE & CHAOS Source-Available View-Only License)
- **Security & Integrity Policy:** [`SECURITY.md`](./SECURITY.md) (Local-first storage, permissions, checksum verification, disclosure)
- **App Privacy Disclosure:** [Format Relay Privacy Policy](https://codeandchaos.dpdns.org/privacy/format-relay)

---

<p align="center">
  <a href="https://codeandchaos.dpdns.org/">
    <img src="./docs/media/studio-badge.png" width="110" alt="CODE & CHAOS - we build stuff." />
  </a>
</p>

<p align="center">
  <strong>Three Developers &nbsp;|&nbsp; Free Forever &nbsp;|&nbsp; View-Only Source</strong><br />
  <a href="https://codeandchaos.dpdns.org/">Official Studio Portal</a>
  &nbsp;&middot;&nbsp;
  <a href="https://www.instagram.com/_codeandchaos.studio_/">Instagram (@_codeandchaos.studio_)</a>
  &nbsp;&middot;&nbsp;
  <a href="https://codeandchaos.dpdns.org/privacy/format-relay">Privacy Disclosure</a>
</p>

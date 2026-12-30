# Format Relay — Workspace Rules & Agent Instructions

These rules apply permanently to all work in this repository (`j:\Format Relay`).

---

## 1. Brand Identity (Permanent Color Palette)
- Format Relay is a **light-themed** desktop suite using the permanent **Warm Cream & Flame** palette:
  - Page Canvas: `#F4EEE0`
  - Surface / Header: `#FAF8EC`
  - Cards: `#FFFFFF`
  - Obsidian Text: `#1A1915`
  - Flame Red-Orange Accent: `#EA4122`
- Never override this brand palette with dark mode or unrelated accent schemes across app pages, setup, or installer/uninstaller cards.
- Keep the official tagline: `Code & Chaos Studio ◆ Every file. Ready for what's next.`
- Official Studio Portal URL: `https://codeandchaos.dpdns.org/`
- Never use the old banned project name anywhere in code, docs, comments, or release notes.

---

## 2. Plain-English Release Notes & Changelogs (Mandatory)
Whenever generating release notes (`scripts/release.py`, `RELEASE_NOTES.md`, `CHANGELOG.md`, or GitHub Releases):
- **Zero Technical Jargon:** Write key highlights and updates in simple, warm, everyday plain English that ordinary users (even people with basic English reading skills) can understand immediately.
  - Explain **what changed for the user** and **why it helps them** (for example: *"You can now customize the Format Wheel slices"* instead of *"Enabled ToolbarPageViewModel binding in MainWindowViewModel"*).
  - Never mention internal C# class names, file names, SHA-256 hashes, MSI/NSIS internals, or developer terminology inside the user-facing highlights.
- **No Generic AI Filler:** Never repeat stale features from earlier versions or output vague boilerplate like *"Internal stability enhancements and optimizations."* Every bullet must describe the **actual changes made in that specific release**.
- **Trustworthy & Honest:** Only list what was actually updated, added, or fixed.

---

## 3. Website Portal Sync Confirmation (Mandatory Closing Line)
The user maintains the official Code & Chaos website portal in a separate chat that supports zero-description syncing (`"update website from latest release"`).
- **At the end of EVERY update, feature addition, bug fix, glitch fix, error fix, or release**, conclude your final message with a dedicated one-line instruction telling the user clearly whether they need to update the website portal:
  - **When a public release or user-facing feature/fix update was pushed/released:**
    `Website Update: Yes — tell your website chat "update website from latest release" so it updates automatically from GitHub and the portal.`
  - **When only internal/local work was done with no new public release:**
    `Website Update: No — no need to update the website right now.`

---

## 4. Microsoft Store Update Confirmation & Steps (Mandatory)
At the end of EVERY update, feature addition, bug fix, glitch fix, error fix, or version build, right after `Website Update:`, include a dedicated `Store Update:` status and clean Partner Center steps when a new version was built:
- **When a new version or Store `.msix` build was produced (`FormatRelay-Store-<version>.msix`):**
  `Store Update: Yes — upload FormatRelay-Store-<version>.msix to Microsoft Partner Center (Store ID: 9PNJ3M6NBJN7) using these steps:`
  1. Open **Partner Center > Apps and games > Format Relay (`9PNJ3M6NBJN7`)** and click **Start update** (or open the active submission).
  2. Go to **Packages**, remove the previous `.msix` if needed, upload `dist/release/windows/FormatRelay-Store-<version>.msix` (x64, Desktop only), and click **Save**.
  3. Go to **Store listings > English (United States)**, paste the updated **What's new in this version** from `store-listing/listing.md`, and click **Save**.
  4. Verify **Properties** (`Privacy Policy: https://codeandchaos.dpdns.org/privacy/format-relay`, `Support: codeandchaos.studio@gmail.com`) and **Submission options > Notes for certification**, then click **Submit to the Store**.
- **When no new version or Store `.msix` build was created:**
  `Store Update: No — no need to update the Microsoft Store right now.`

---

## 5. Automatic Git Push Rule (Mandatory)
- Whenever completing code changes, fixes, features, Store setup, or release updates in `j:\Format Relay`, automatically stage, commit, and push to both `origin main` and `origin main:master` after verification without waiting to ask.
- Every release build (`scripts/release.py`) must automatically generate `FormatRelay-Store-<version>.msix` via `scripts/package-msix.ps1` and attach it alongside the Setup `.exe` and Portable `.exe` on GitHub Releases.

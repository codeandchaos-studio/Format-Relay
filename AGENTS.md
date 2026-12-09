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

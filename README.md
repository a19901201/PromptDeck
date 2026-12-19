# PromptDeck

[![Open VSX downloads](https://img.shields.io/open-vsx/dt/a19901201/promptdeck?label=Open%20VSX%20downloads&color=67ac09)](https://open-vsx.org/extension/a19901201/promptdeck)
[![VS Marketplace installs](https://vsmarketplacebadges.dev/installs/a19901201.promptdeck.svg?label=VS%20Marketplace%20installs&color=67ac09)](https://marketplace.visualstudio.com/items?itemName=a19901201.promptdeck)
[![Open VSX version](https://img.shields.io/open-vsx/v/a19901201/promptdeck?label=Open%20VSX%20version&color=67ac09)](https://open-vsx.org/extension/a19901201/promptdeck)
[![Open VSX rating](https://img.shields.io/open-vsx/rating/a19901201/promptdeck?label=Open%20VSX%20rating&color=67ac09)](https://open-vsx.org/extension/a19901201/promptdeck/reviews)
[![License](https://img.shields.io/github/license/a19901201/PromptDeck?color=67ac09)](https://github.com/a19901201/PromptDeck/blob/main/LICENSE)

**English** · [繁體中文](https://github.com/a19901201/PromptDeck/blob/main/README.zh-TW.md) · [简体中文](https://github.com/a19901201/PromptDeck/blob/main/README.zh-CN.md)

A reusable AI prompt staging sidebar for VS Code and other VS Code–compatible editors: one list, shared across every project, with folders, drag-and-drop ordering, and one-click copy.

## Screenshots

<p>
  <img src="https://raw.githubusercontent.com/a19901201/PromptDeck/main/assets/sidebar-dark.png" width="300" alt="PromptDeck sidebar in a dark theme, showing folder tabs and prompt cards" />
  <img src="https://raw.githubusercontent.com/a19901201/PromptDeck/main/assets/sidebar-light.png" width="300" alt="PromptDeck sidebar in a light theme, showing folder tabs and prompt cards" />
</p>
<p>
  <img src="https://raw.githubusercontent.com/a19901201/PromptDeck/main/assets/settings-dark.png" width="580" alt="PromptDeck settings page in a dark theme" />
</p>
<p>
  <img src="https://raw.githubusercontent.com/a19901201/PromptDeck/main/assets/settings-light.png" width="580" alt="PromptDeck settings page in a light theme" />
</p>

## Why PromptDeck

Half-formed prompts, debugging phrasings, and the project context you paste into an AI chat over and over usually end up scattered across notes and chat windows. PromptDeck pulls that into the sidebar: one view, one list, one click to copy. No extra tab, no external service.

- Prompts live in a plain JSON file, so they survive workspace switches and project changes
- Fully offline: no network calls, no uploads, no telemetry
- No front-end framework. The UI is plain DOM with VS Code theme variables, so the package stays tiny

## Features

- **Shared across projects**: every prompt is stored once, globally, so you see the same list in every workspace and remote folder
- **Folders**: a built-in `General` folder that cannot be deleted, plus your own folders with rename and delete
- **Fast entry**: type in the composer and press `Ctrl+Enter` (`Cmd+Enter` on macOS), or click the send arrow; line breaks are preserved exactly
- **Drag to reorder**: rearrange cards inside a folder, or drag a card onto a folder tab to move it
- **Copy without side effects**: copying writes to the clipboard only. Marking a card as used is a separate, explicit action, so you can copy as many times as you like without the card greying out
- **Used markers**: used cards sink to the bottom of the folder, drop to a muted tone, and carry an accent bar plus a Used badge; click again to restore
- **Inline editing**: double-click a card to edit; `Ctrl+Enter`/`Cmd+Enter` or clicking away saves, `Esc` cancels
- **Four interface languages**: English, Traditional Chinese, Simplified Chinese, and Japanese. Follow your editor's display language automatically, or pin one on the settings page
- **Configurable storage location**: use the platform default, or point PromptDeck at any folder or `.json` file you like
- **Theme aware**: every colour comes from VS Code theme variables, so light and dark themes are handled automatically

## Install

The download count above tracks Open VSX, the default registry for VSCodium, code-server, Cursor, Windsurf and most other VS Code-compatible editors. The Marketplace install count only covers editors that resolve extensions from Microsoft's registry, so the two numbers are separate views of the same extension; both listings ship the same version.

- VS Code Marketplace: search for `PromptDeck` or [open the extension page](https://marketplace.visualstudio.com/items?itemName=a19901201.promptdeck)
- Open VSX: search for `PromptDeck` or [open the extension page](https://open-vsx.org/extension/a19901201/promptdeck)
- Command line:
  - VS Code: `code --install-extension a19901201.promptdeck`
  - VSCodium: `codium --install-extension a19901201.promptdeck`
  - code-server: `code-server --install-extension a19901201.promptdeck`
- Offline: download the `.vsix` from [Releases](https://github.com/a19901201/PromptDeck/releases), then run `code --install-extension promptdeck-<version>.vsix`

After installation, a PromptDeck icon appears in the activity bar. If you cannot see it, check **View → Appearance → Activity Bar**.


## Supported editors

PromptDeck only uses the standard VS Code Extension API (Webview View, configuration, clipboard, and the extension context), with no native modules and no platform-specific code. Any editor that implements the VS Code extension surface can run it with identical behaviour.

- Editors that use the Microsoft Marketplace: VS Code, VS Code for the Web, GitHub Codespaces
- Editors that resolve extensions from Open VSX by default: VSCodium, code-server, openvscode-server, Gitpod, Eclipse Theia, Cursor, Windsurf, Coder
- Minimum requirement: `engines.vscode` is `^1.85.0`, i.e. VS Code-family editors from November 2023 onwards

If your editor has no marketplace or the marketplace does not carry PromptDeck, install the `.vsix` manually; behaviour is the same.

## Usage

- **Add a prompt**: type in the composer at the bottom, then press `Ctrl+Enter`/`Cmd+Enter` or click the send arrow
- **Copy a prompt**: click the copy icon on the card. The text goes to the clipboard and nothing else changes
- **Mark as used**: click the circle-check icon; used cards sink to the bottom. Click again to unmark
- **Edit a prompt**: double-click the card text, then save with `Ctrl+Enter`/`Cmd+Enter` or by clicking away
- **Delete a prompt**: click the trash icon once to arm, then click the check icon to confirm
- **Reorder prompts**: drag a card to the target position
- **Folder actions**: click the new-folder icon to create a folder, double-click a folder tab to rename it, click the trash icon on the tab to delete it (`General` cannot be deleted, and deleting a folder removes its prompts)
- **Settings**: click the gear in the sidebar title bar (or run `PromptDeck: Open Settings`) for language, text size, and storage location

## Settings

- `promptdeck.fontSize`: card text size in px, default `13`, range `11`–`24`
- `promptdeck.language`: interface language, one of `auto`, `en`, `zh-TW`, `zh-CN`, `ja`; the default `auto` follows your editor's display language
- `promptdeck.storagePath`: folder or `.json` file used for storage. Empty means the platform default. `~` is expanded to your home directory

Changing this setting switches PromptDeck to that file immediately; existing prompts are not copied over automatically.

All three apply immediately; no window reload is needed. The first two can also be changed on the settings page.

## Data storage and privacy

- Prompts and folders are stored as a single JSON file (`prompts.json`), shared by every workspace:
  - Windows: `%APPDATA%\Code\User\globalStorage\a19901201.promptdeck\prompts.json`
  - macOS: `~/Library/Application Support/Code/User/globalStorage/a19901201.promptdeck/prompts.json`
  - Linux: `~/.config/Code/User/globalStorage/a19901201.promptdeck/prompts.json`
- The path above is what VS Code reports through `globalStorageUri`, so it follows the same per-platform rules VS Code itself uses. In a Remote-SSH, Dev Container, WSL, or Codespaces session the file lives on the remote side, not on your local machine
- Set `promptdeck.storagePath` to move the file somewhere you control, such as a synced folder
- A damaged file is backed up next to the original as `prompts.json.<timestamp>.bak` before PromptDeck rebuilds an empty one
- Existing data written by 0.1.0 is migrated into the JSON file automatically the first time 0.1.1 starts
- PromptDeck never reads workspace files, never modifies your code, never sends network requests, and never collects telemetry
- The webview enforces a strict CSP and renders all user input as text nodes, never as HTML


## Development

Requirements:

- Node.js 22 or newer (minimum for `@vscode/vsce`)
- VS Code 1.85 or newer
- npm

```bash
npm install
npm run compile
```

Press `F5` to launch the Extension Development Host. `npm run watch` recompiles on save.

Project layout:

- `src/extension.ts`: activation entry point; registers the webview view, the settings command, and configuration listeners
- `src/storageManager.ts`: JSON file storage, data model, path resolution, and migration from the old `globalState` keys
- `src/promptViewProvider.ts`: sidebar HTML, message protocol, and clipboard handling
- `src/settingsPanel.ts`: settings webview (language, text size, storage path)
- `src/i18n.ts`: string catalogues for English, Traditional Chinese, Simplified Chinese, and Japanese
- `media/main.js`: sidebar front-end logic, plain DOM, no framework
- `media/main.css`: sidebar styles, all from VS Code theme variables
- `media/settings.js`, `media/settings.css`: settings page front-end
- `resources/icon.svg`: activity bar icon
- `resources/logo.png`: marketplace listing icon (128×128)
- `scripts/make-logo.ps1`: regenerates `resources/logo.png` with .NET; excluded from the package
- `assets/`: screenshots and demo material; excluded from the package

## Packaging and publishing

Build a `.vsix` locally:

```bash
npm run package
```

Publishing is automated: GitHub Actions publishes when the `release` branch receives a sync PR from `main` (merging into `main` alone never publishes).

1. `npm ci` and `npm run compile`
2. Version gate: compare against the latest published version; skip everything when the version was not bumped
3. `npx @vscode/vsce package` produces `promptdeck.vsix`
4. `npx @vscode/vsce publish --oidc` publishes to the VS Code Marketplace through Trusted Publishing (GitHub Actions OIDC), so no Personal Access Token has to be stored
5. `npx ovsx publish` publishes to Open VSX using the `OVSX_PAT` repository secret; the step is skipped when the secret is absent
6. A `v<version>` tag and GitHub Release are created with the `.vsix` attached

Before publishing, make sure `version`, `publisher`, and `repository` in `package.json` match reality. Marketplaces reject duplicate versions, so every release needs a version bump in its PR.

Release checklist (pushing to `dev` alone publishes nothing):

1. On `dev`, bump `version` in `package.json` and both places in `package-lock.json`, and add a `## <version>` section to `CHANGELOG.md`
2. Run `git merge origin/main` on `dev` first — `main` uses squash merges, so its history diverges and a PR is otherwise almost always conflicted; resolve conflicts (keep the new version and CHANGELOG section), then `git push`
3. Open a PR `dev → main` (the `Guard version bump` check must pass) and squash-merge it
4. Open a PR `main → release` and merge it — this is what triggers `Publish Extension`
5. Confirm the run succeeded (all publish steps and the `v<version>` GitHub Release), then merge `origin/main` back into `dev` and push

## FAQ

- **Do prompts follow the project?** No. They are stored once in a global JSON file that every workspace shares.
- **Does it need a network, an account, or an API key?** No. It is fully offline, with no requests, no uploads, and no telemetry.
- **Can I use it as a prompt library or prompt manager?** Yes. Each card is a reusable prompt template: recurring questions, project context, debugging instructions, review checklists.
- **How is this different from code snippets?** Snippets insert code at the cursor. PromptDeck copies a whole prompt to the system clipboard so you can paste it into ChatGPT, Claude, Gemini, Copilot Chat, or any other AI tool.
- **How do I move prompts to another machine?** Point `promptdeck.storagePath` at a synced folder (OneDrive, Dropbox, a git repo, a network share), or copy `prompts.json` manually.
- **Where did my 0.1.0 prompts go?** They were migrated into `prompts.json` on first start; the old entries remain in VS Code's global state as a passive backup.
- **Which editors are supported?** See "Supported editors" above.
- **Which languages does the UI support?** English, Traditional Chinese, Simplified Chinese, and Japanese; the default follows the VS Code display language.

MIT License, see [LICENSE](https://github.com/a19901201/PromptDeck/blob/main/LICENSE). Report problems in [Issues](https://github.com/a19901201/PromptDeck/issues), and see [CHANGELOG.md](https://github.com/a19901201/PromptDeck/blob/main/CHANGELOG.md) for the version history.

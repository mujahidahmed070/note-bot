# Note Bot

Note Bot is a Chrome extension that allows you to easily capture, edit, and manage notes directly from any webpage. Simply toggle Note Mode, select text, and save your notes with context — all stored locally for quick access and export.

---

## Features

- **Toggle Note Mode:** Activate or deactivate note-taking with a click.
- **Text Selection Popup:** Select any text on a page and instantly save or edit notes.
- **Local Storage:** Notes are saved with URL and timestamp in local storage.
- **Notes Management UI:** View, search, edit, delete, and export all your saved notes.
- **Clean & User-Friendly:** Minimal design for seamless user experience.

---

## Installation

1. Clone or download this repository.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the extension folder.
5. The Note Bot icon will appear in your toolbar.

---

## Usage

1. Click the Note Bot icon to toggle **Note Mode**.
2. When active, select any text on a webpage — a popup will appear to edit/save the note.
3. Save notes which include the selected text, page URL, and timestamp.
4. Manage saved notes by opening the extension popup (configure later via shortcut or menu).
5. Export notes in Markdown format for backup or sharing.

---

## Permissions

- `activeTab`, `scripting`: To inject scripts into active tabs.
- `storage`: To save and retrieve notes locally.
- `<all_urls>`: To allow Note Mode on any webpage.

---

## Development

- The extension uses Manifest V3 with background service workers.
- Content scripts handle text selection and note popup.
- Popup page provides UI for managing saved notes.

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

## License

MIT License © 2025

---

## Contact

Created by **[Your Name]** — feel free to open issues or submit PRs!

<h1 align="center">✂️ Large Code Prompt Splitter</h1>

<p align="center">
  <strong>Fast, client-side utility to split large codebases and prompts into clean AI-ready chunks</strong><br />
  Zero backend · Runs 100% locally in your browser
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Stack-HTML%20%C2%B7%20CSS%20%C2%B7%20JS-f59e0b?style=for-the-badge&amp;logo=javascript&amp;logoColor=white" alt="HTML CSS JS" />
  <img src="https://img.shields.io/badge/Runtime-100%25%20Client--Side-10b981?style=for-the-badge" alt="Client-Side" />
</p>

---

A simple, user-friendly web application to split large code or text prompts into smaller, manageable chunks for use with various AI platforms (DeepSeek, Cursor, ChatGPT, Claude, etc.).

<!-- tour:start (made from the release notes and the tour on alimul-avro.github.io, so edit it there) -->
## Try it live

Cut long text into parts for AI chats. **[Open Prompt Splitter](https://alimul-avro.github.io/prompt-splitter/)**. It is free and runs in your browser.

<a href="https://alimul-avro.github.io/prompt-splitter/"><img src="https://alimul-avro.github.io/home/img/tool-prompt-splitter.webp" width="560" alt="Prompt Splitter" /></a>

### How to use it

1. Paste your text or code.
2. Set the maximum size of each part.
3. Copy the parts one by one, or download them all.
<!-- tour:end -->

## Features

- **Split large text/code** into chunks by character limit
- **Platform-specific formatting** for DeepSeek, Cursor, ChatGPT, Claude, or plain text
- **Preserve line breaks** (optional)
- **Live character counter**
- **Copy individual or all chunks** to clipboard
- **Download all chunks** as a text file
- **Preview formatted output** in a modal
- **Drag-and-drop reordering** of chunks
- **Light/Dark mode toggle** (remembers your preference)

## Installation

No installation required! Just open `index.html` in your browser.

Alternatively, to run locally:

```bash
# Clone this repository
git clone https://github.com/alimul-avro/prompt-splitter.git
cd prompt-splitter
# Open index.html in your browser
```

## Usage

1. Paste your large code or text into the input box.
2. Set the maximum characters per chunk.
3. Select your target platform for formatting.
4. (Optional) Toggle 'Preserve Line Breaks'.
5. Click **Split Prompt**.
6. Copy, download, or preview the split chunks as needed.

## Project Structure

```
prompt-splitter/
├── index.html      # Main HTML file
├── script.js       # Application logic (splitting, formatting, UI)
├── style.css       # Modern responsive styles (light/dark mode)
└── README.md       # Project documentation
```

## Author

[Alimul Avro](https://github.com/alimul-avro)


// MarkdownStudio - Live Markdown Editor
class MarkdownStudio {
    constructor() {
        this.editor = document.getElementById('editor');
        this.preview = document.getElementById('preview');
        this.syncScroll = true;
        this.init();
    }

    init() {
        this.configureMarked();
        this.loadSavedContent();
        this.setupEventListeners();
        this.render();
    }

    configureMarked() {
        // Configure marked with highlight.js
        marked.setOptions({
            highlight: (code, lang) => {
                if (lang && hljs.getLanguage(lang)) {
                    try {
                        return hljs.highlight(code, { language: lang }).value;
                    } catch (e) {}
                }
                return hljs.highlightAuto(code).value;
            },
            breaks: true,
            gfm: true,
        });
    }

    loadSavedContent() {
        const saved = localStorage.getItem('markdown_content');
        if (saved) {
            this.editor.value = saved;
        } else {
            // Default content
            this.editor.value = `# Welcome to MarkdownStudio

A powerful **live markdown editor** with real-time preview.

## Features

- **Live Preview** - See your changes instantly
- **Syntax Highlighting** - Beautiful code blocks
- **Export Options** - HTML, Markdown, PDF
- **Dark Theme** - Easy on the eyes

## Code Example

\`\`\`javascript
function greet(name) {
    return \`Hello, \${name}!\`;
}

console.log(greet('World'));
\`\`\`

## Task List

- [x] Create markdown editor
- [x] Add live preview
- [ ] Add more features

## Quote

> "The best way to predict the future is to create it."
> — Peter Drucker

## Table

| Feature | Status |
|---------|--------|
| Editor | Done |
| Preview | Done |
| Export | Done |

---

*Start editing to see the magic happen!*
`;
        }
    }

    saveContent() {
        localStorage.setItem('markdown_content', this.editor.value);
    }

    setupEventListeners() {
        // Editor input
        this.editor.addEventListener('input', () => {
            this.render();
            this.updateStats();
            this.saveContent();
        });

        // Editor scroll sync
        this.editor.addEventListener('scroll', () => {
            if (this.syncScroll) {
                const percentage = this.editor.scrollTop / (this.editor.scrollHeight - this.editor.clientHeight);
                this.preview.scrollTop = percentage * (this.preview.scrollHeight - this.preview.clientHeight);
            }
        });

        // Cursor position
        this.editor.addEventListener('click', () => this.updateCursorPosition());
        this.editor.addEventListener('keyup', () => this.updateCursorPosition());

        // Format buttons
        document.querySelectorAll('.format-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                if (action) this.format(action);
            });
        });

        // View toggle
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const view = btn.dataset.view;
                this.setView(view);
            });
        });

        // Sync scroll toggle
        document.getElementById('sync-scroll-btn').addEventListener('click', (e) => {
            this.syncScroll = !this.syncScroll;
            e.currentTarget.classList.toggle('active', this.syncScroll);
        });

        // Export dropdown
        document.getElementById('export-btn').addEventListener('click', () => {
            document.getElementById('export-menu').classList.toggle('active');
        });

        // Close dropdown on outside click
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.export-dropdown')) {
                document.getElementById('export-menu').classList.remove('active');
            }
        });

        // Export actions
        document.querySelectorAll('[data-export]').forEach(btn => {
            btn.addEventListener('click', () => {
                const format = btn.dataset.export;
                this.export(format);
                document.getElementById('export-menu').classList.remove('active');
            });
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key.toLowerCase()) {
                    case 'b':
                        e.preventDefault();
                        this.format('bold');
                        break;
                    case 'i':
                        e.preventDefault();
                        this.format('italic');
                        break;
                    case 'k':
                        e.preventDefault();
                        this.format('link');
                        break;
                    case 's':
                        e.preventDefault();
                        this.saveContent();
                        break;
                }
            }
        });

        // Tab support in editor
        this.editor.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                e.preventDefault();
                const start = this.editor.selectionStart;
                const end = this.editor.selectionEnd;
                const value = this.editor.value;

                this.editor.value = value.substring(0, start) + '    ' + value.substring(end);
                this.editor.selectionStart = this.editor.selectionEnd = start + 4;
                this.render();
            }
        });

        // Initial stats
        this.updateStats();
        this.updateCursorPosition();
    }

    render() {
        const markdown = this.editor.value;
        this.preview.innerHTML = marked.parse(markdown);

        // Make checkboxes interactive
        this.preview.querySelectorAll('input[type="checkbox"]').forEach(cb => {
            cb.addEventListener('change', () => {
                // This is just for visual feedback in preview
                // Real implementation would update the source
            });
        });
    }

    updateStats() {
        const text = this.editor.value;
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const chars = text.length;

        document.getElementById('word-count').textContent = `${words} word${words !== 1 ? 's' : ''}`;
        document.getElementById('char-count').textContent = `${chars} char${chars !== 1 ? 's' : ''}`;
    }

    updateCursorPosition() {
        const text = this.editor.value.substring(0, this.editor.selectionStart);
        const lines = text.split('\n');
        const line = lines.length;
        const col = lines[lines.length - 1].length + 1;

        document.getElementById('cursor-position').textContent = `Ln ${line}, Col ${col}`;
    }

    format(action) {
        const start = this.editor.selectionStart;
        const end = this.editor.selectionEnd;
        const text = this.editor.value;
        const selected = text.substring(start, end);

        let replacement = '';
        let cursorOffset = 0;

        switch (action) {
            case 'bold':
                replacement = `**${selected || 'bold text'}**`;
                cursorOffset = selected ? 0 : -2;
                break;
            case 'italic':
                replacement = `*${selected || 'italic text'}*`;
                cursorOffset = selected ? 0 : -1;
                break;
            case 'strikethrough':
                replacement = `~~${selected || 'strikethrough'}~~`;
                cursorOffset = selected ? 0 : -2;
                break;
            case 'h1':
                replacement = `# ${selected || 'Heading 1'}`;
                break;
            case 'h2':
                replacement = `## ${selected || 'Heading 2'}`;
                break;
            case 'h3':
                replacement = `### ${selected || 'Heading 3'}`;
                break;
            case 'ul':
                replacement = selected
                    ? selected.split('\n').map(line => `- ${line}`).join('\n')
                    : '- List item';
                break;
            case 'ol':
                replacement = selected
                    ? selected.split('\n').map((line, i) => `${i + 1}. ${line}`).join('\n')
                    : '1. List item';
                break;
            case 'task':
                replacement = selected
                    ? selected.split('\n').map(line => `- [ ] ${line}`).join('\n')
                    : '- [ ] Task item';
                break;
            case 'quote':
                replacement = selected
                    ? selected.split('\n').map(line => `> ${line}`).join('\n')
                    : '> Quote';
                break;
            case 'code':
                replacement = `\`${selected || 'code'}\``;
                cursorOffset = selected ? 0 : -1;
                break;
            case 'codeblock':
                replacement = `\`\`\`\n${selected || 'code'}\n\`\`\``;
                break;
            case 'link':
                replacement = `[${selected || 'link text'}](url)`;
                break;
            case 'image':
                replacement = `![${selected || 'alt text'}](image-url)`;
                break;
            case 'table':
                replacement = `| Header 1 | Header 2 | Header 3 |
|----------|----------|----------|
| Cell 1   | Cell 2   | Cell 3   |
| Cell 4   | Cell 5   | Cell 6   |`;
                break;
            case 'hr':
                replacement = '\n---\n';
                break;
        }

        this.editor.value = text.substring(0, start) + replacement + text.substring(end);

        // Set cursor position
        const newPosition = start + replacement.length + cursorOffset;
        this.editor.selectionStart = this.editor.selectionEnd = newPosition;
        this.editor.focus();

        this.render();
        this.saveContent();
    }

    setView(view) {
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });

        const mainContent = document.querySelector('.main-content');
        mainContent.classList.remove('editor-only', 'preview-only');

        if (view === 'editor') {
            mainContent.classList.add('editor-only');
        } else if (view === 'preview') {
            mainContent.classList.add('preview-only');
        }
    }

    export(format) {
        switch (format) {
            case 'html':
                this.exportHTML();
                break;
            case 'md':
                this.exportMarkdown();
                break;
            case 'copy':
                this.copyToClipboard();
                break;
            case 'pdf':
                this.printPDF();
                break;
        }
    }

    exportHTML() {
        const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Exported Markdown</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            max-width: 800px;
            margin: 0 auto;
            padding: 2rem;
            color: #333;
        }
        h1, h2, h3, h4, h5, h6 { margin-top: 1.5em; margin-bottom: 0.5em; }
        h1 { border-bottom: 1px solid #eee; padding-bottom: 0.3em; }
        h2 { border-bottom: 1px solid #eee; padding-bottom: 0.3em; }
        code { background: #f5f5f5; padding: 0.2em 0.4em; border-radius: 3px; }
        pre { background: #f5f5f5; padding: 1rem; border-radius: 5px; overflow-x: auto; }
        pre code { background: none; padding: 0; }
        blockquote { border-left: 4px solid #7c3aed; margin: 1em 0; padding: 0.5em 1em; background: #f9f9f9; }
        table { border-collapse: collapse; width: 100%; }
        th, td { border: 1px solid #ddd; padding: 0.75rem; text-align: left; }
        th { background: #f5f5f5; }
        img { max-width: 100%; }
        a { color: #7c3aed; }
    </style>
</head>
<body>
${this.preview.innerHTML}
</body>
</html>`;

        this.downloadFile(html, 'document.html', 'text/html');
    }

    exportMarkdown() {
        this.downloadFile(this.editor.value, 'document.md', 'text/markdown');
    }

    downloadFile(content, filename, type) {
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    copyToClipboard() {
        navigator.clipboard.writeText(this.editor.value).then(() => {
            // Visual feedback
            const btn = document.getElementById('export-btn');
            const originalText = btn.innerHTML;
            btn.innerHTML = 'Copied!';
            setTimeout(() => {
                btn.innerHTML = originalText;
            }, 1500);
        });
    }

    printPDF() {
        window.print();
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    new MarkdownStudio();
});

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const inputTextarea = document.getElementById('inputText');
    const charLimitInput = document.getElementById('charLimit');
    const splitButton = document.getElementById('splitButton');
    const chunksContainer = document.getElementById('chunksContainer');
    const charCounter = document.getElementById('charCounter');
    const copyAllButton = document.getElementById('copyAllButton');
    const downloadChunksButton = document.getElementById('downloadChunksButton');
    const platformSelect = document.getElementById('platformSelect');
    const preserveLineBreaks = document.getElementById('preserveLineBreaks');
    const themeToggle = document.getElementById('themeToggle');
    const themeIcon = themeToggle.querySelector('.theme-icon');
    const themeText = themeToggle.querySelector('.theme-text');
    const previewButton = document.getElementById('previewButton');
    const previewModal = document.getElementById('previewModal');
    const previewContent = document.getElementById('previewContent');
    const closeModal = document.querySelector('.close-modal');

    let generatedChunks = [];

    // Theme Toggle
    const setTheme = (isDark) => {
        document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
        themeIcon.textContent = isDark ? '☀️' : '🌙';
        themeText.textContent = isDark ? 'Light Mode' : 'Dark Mode';
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    };

    // Initialize theme from localStorage
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        setTheme(savedTheme === 'dark');
    }

    themeToggle.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        setTheme(!isDark);
    });

    // Live character counter
    inputTextarea.addEventListener('input', () => {
        charCounter.textContent = `${inputTextarea.value.length} characters`;
    });

    // Split button click handler
    splitButton.addEventListener('click', () => {
        const text = inputTextarea.value;
        const charLimit = parseInt(charLimitInput.value, 10);
        
        if (text.length === 0) {
            alert('Please enter some text to split.');
            return;
        }

        if (isNaN(charLimit) || charLimit <= 0) {
            alert('Please enter a valid character limit.');
            return;
        }

        // Clear previous chunks and reset generatedChunks
        chunksContainer.innerHTML = '';
        generatedChunks = [];
        
        // Split text into chunks
        let currentChunk = '';
        let currentLength = 0;
        
        // Cut lines that are longer than the limit, so no chunk can exceed it.
        // One character is kept free for the separator added after each piece.
        const maxPiece = Math.max(1, charLimit - 1);
        const lines = text.split('\n').flatMap(line => {
            const pieces = [];
            let rest = line;
            while (rest.length > maxPiece) {
                const space = rest.lastIndexOf(' ', maxPiece);
                let cut = space > 0 ? space : maxPiece;
                // Do not cut an emoji or other surrogate pair in half
                const code = rest.charCodeAt(cut - 1);
                if (cut > 1 && code >= 0xD800 && code <= 0xDBFF) cut--;
                pieces.push(rest.slice(0, cut));
                rest = rest.slice(space > 0 ? cut + 1 : cut);
            }
            pieces.push(rest);
            return pieces;
        });
        for (const line of lines) {
            const lineLength = line.length + 1; // +1 for the newline character
            
            if (currentLength + lineLength > charLimit && currentChunk.length > 0) {
                generatedChunks.push(currentChunk.trim());
                currentChunk = line + (preserveLineBreaks.checked ? '\n' : ' ');
                currentLength = lineLength;
            } else {
                currentChunk += line + (preserveLineBreaks.checked ? '\n' : ' ');
                currentLength += lineLength;
            }
        }
        
        if (currentChunk.length > 0) {
            generatedChunks.push(currentChunk.trim());
        }

        // Display chunks
        generatedChunks.forEach((chunk, index) => {
            const chunkElement = document.createElement('div');
            chunkElement.classList.add('chunk');
            chunkElement.draggable = true;

            const chunkHeader = document.createElement('div');
            chunkHeader.classList.add('chunk-header');
            chunkHeader.innerHTML = `
                <span>Chunk ${index + 1} (Length: ${chunk.length})</span>
                <div class="chunk-actions">
                    <button class="copy-chunk-button" data-chunk-index="${index}">Copy</button>
                </div>
            `;
            chunkElement.appendChild(chunkHeader);

            const chunkContent = document.createElement('div');
            chunkContent.classList.add('chunk-content');
            chunkContent.textContent = chunk;
            chunkElement.appendChild(chunkContent);

            chunksContainer.appendChild(chunkElement);

            // Add click listener for collapsing
            chunkHeader.addEventListener('click', () => {
                chunkContent.classList.toggle('active');
            });

            // Add drag and drop functionality
            chunkElement.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', index);
                chunkElement.classList.add('dragging');
            });

            chunkElement.addEventListener('dragend', () => {
                chunkElement.classList.remove('dragging');
            });

            chunkElement.addEventListener('dragover', (e) => {
                e.preventDefault();
                const draggingElement = document.querySelector('.dragging');
                if (draggingElement !== chunkElement) {
                    const rect = chunkElement.getBoundingClientRect();
                    const offset = e.clientY - rect.top;
                    if (offset < rect.height / 2) {
                        chunkElement.parentNode.insertBefore(draggingElement, chunkElement);
                    } else {
                        chunkElement.parentNode.insertBefore(draggingElement, chunkElement.nextSibling);
                    }
                }
            });
        });

        // Show/hide buttons based on chunks
        const hasChunks = generatedChunks.length > 0;
        copyAllButton.style.display = hasChunks ? 'inline-block' : 'none';
        downloadChunksButton.style.display = hasChunks ? 'inline-block' : 'none';
        previewButton.style.display = hasChunks ? 'inline-block' : 'none';

        // Add event listeners for individual copy buttons
        document.querySelectorAll('.copy-chunk-button').forEach(button => {
            button.addEventListener('click', (event) => {
                event.stopPropagation();
                const chunkIndex = parseInt(button.dataset.chunkIndex, 10);
                const textToCopy = formatChunk(generatedChunks[chunkIndex], chunkIndex + 1, generatedChunks.length, platformSelect.value, 'copy');
                navigator.clipboard.writeText(textToCopy).then(() => {
                    // Add copied class to the chunk
                    const chunkElement = button.closest('.chunk');
                    chunkElement.classList.add('copied');
                }).catch(err => {
                    console.error('Failed to copy chunk: ', err);
                });
            });
        });
    });

    // Format chunk based on platform
    function formatChunk(chunk, chunkNumber, totalChunks, platform, usage) {
        let formattedChunk = chunk;
        const header = `Chunk ${chunkNumber} of ${totalChunks}:\n`;
        const waitMessage = "Do not output or interpret any of the prompt until I tell you. Wait for all parts to be submitted.\n\n";

        switch (platform) {
            case 'deepseek':
                formattedChunk = `\`\`\`\n${chunk}\n\`\`\``;
                break;
            case 'cursor':
                formattedChunk = `\`\`\`\n// chunk ${chunkNumber}\n${chunk}\n\`\`\``;
                break;
            case 'chatgpt':
                formattedChunk = `Part ${chunkNumber} of ${totalChunks}:\n\`\`\`\n${chunk}\n\`\`\``;
                break;
            case 'claude':
                const prefix = chunkNumber % 2 !== 0 ? 'Human:' : 'Assistant:';
                formattedChunk = `${prefix} ${chunk}`;
                break;
            case 'none':
            default:
                formattedChunk = chunk;
                break;
        }

        if ((usage === 'copy' || usage === 'download') && platform !== 'chatgpt') {
            return `${header}${waitMessage}${formattedChunk}`;
        }
        return `${waitMessage}${formattedChunk}`;
    }

    // Copy All functionality
    copyAllButton.addEventListener('click', () => {
        const platform = platformSelect.value;
        const totalChunks = generatedChunks.length;
        const allChunksFormatted = generatedChunks.map((chunk, index) => {
            return formatChunk(chunk, index + 1, totalChunks, platform, 'copy');
        }).join('\n\n---\n\n');

        navigator.clipboard.writeText(allChunksFormatted).then(() => {
            // Add copied class to all chunks
            document.querySelectorAll('.chunk').forEach(chunk => {
                chunk.classList.add('copied');
            });
        }).catch(err => {
            console.error('Failed to copy all chunks: ', err);
        });
    });

    // Download functionality
    downloadChunksButton.addEventListener('click', () => {
        const platform = platformSelect.value;
        const totalChunks = generatedChunks.length;
        const allChunksFormatted = generatedChunks.map((chunk, index) => {
            return formatChunk(chunk, index + 1, totalChunks, platform, 'download');
        }).join('\n\n---\n\n');

        const blob = new Blob([allChunksFormatted], { type: 'text/plain' });
        const anchorElement = document.createElement('a');
        anchorElement.href = URL.createObjectURL(blob);
        anchorElement.download = 'chunks.txt';
        anchorElement.click();
        URL.revokeObjectURL(anchorElement.href);
    });

    // Preview functionality
    previewButton.addEventListener('click', () => {
        const platform = platformSelect.value;
        const totalChunks = generatedChunks.length;
        const allChunksFormatted = generatedChunks.map((chunk, index) => {
            return formatChunk(chunk, index + 1, totalChunks, platform, 'copy');
        }).join('\n\n---\n\n');

        previewContent.textContent = allChunksFormatted;
        previewModal.classList.add('active');
    });

    // Close modal
    closeModal.addEventListener('click', () => {
        previewModal.classList.remove('active');
    });

    // Close modal when clicking outside
    previewModal.addEventListener('click', (e) => {
        if (e.target === previewModal) {
            previewModal.classList.remove('active');
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && previewModal.classList.contains('active')) {
            previewModal.classList.remove('active');
        }
    });
});
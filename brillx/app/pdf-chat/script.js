import { marked } from 'marked';


// Configure marked.js
marked.setOptions({
    breaks: true,
    gfm: true,
    headerIds: false,
    mangle: false,
    highlight: function(code, lang) {
        if (lang && hljs.getLanguage(lang)) {
            try {
                return hljs.highlight(code, { language: lang }).value;
            } catch (err) {}
        }
        return hljs.highlightAuto(code).value;
    }
});

// API Configuration
const API_URL = 'http://localhost:7777';

// State
let pdfLoaded = false;
let currentPdfUrl = null;

// Load Native PDF Viewer
function loadNativePDFViewer(url) {
    const container = document.getElementById('pdfViewerContainer');
    
    // Create iframe/embed for native PDF viewing
    container.innerHTML = `
        <embed 
            id="pdfEmbed" 
            src="${url}#toolbar=1&navpanes=1&scrollbar=1" 
            type="application/pdf"
            width="100%" 
            height="100%"
        />
    `;
}

// File Upload Handler
document.getElementById('fileInput')?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    addSystemMessage('📤 Uploading and processing PDF... Please wait.');

    try {
        const response = await fetch(`${API_URL}/upload_pdf`, {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            pdfLoaded = true;

            document.getElementById('pdfInfo').textContent = 
                `📄 ${data.filename} (${data.total_chunks} chunks)`;
            
            addSystemMessage(
                `✅ **PDF loaded successfully!** ${data.total_pages} pages indexed with ${data.total_chunks} text chunks.`
            );

            // Enable chat
            document.getElementById('chatInput').disabled = false;
            document.getElementById('sendBtn').disabled = false;

            // Load PDF in native viewer
            currentPdfUrl = `${API_URL}/pdf_file?t=${Date.now()}`;
            loadNativePDFViewer(currentPdfUrl);

        } else {
            addSystemMessage('❌ Failed to process PDF. Please try again.');
        }
    } catch (error) {
        console.error('Error:', error);
        addSystemMessage('❌ Error uploading PDF: ' + error.message);
    }
});

// Message Functions
function parseMarkdown(text) {
    // Convert markdown-style citations to styled spans
    text = text.replace(/【(.*?)】/g, '<span class="citation">[$1]</span>');
    
    // Parse markdown
    let html = marked.parse(text);
    
    return html;
}

function addMessage(content, type, avatar) {
    const messagesDiv = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'message-avatar';
    avatarDiv.textContent = avatar || (type === 'user' ? '👤' : '🤖');
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'message-bubble';
    
    const textDiv = document.createElement('div');
    textDiv.className = 'message-text';
    
    // Parse markdown
    textDiv.innerHTML = parseMarkdown(content);
    
    bubbleDiv.appendChild(textDiv);
    contentDiv.appendChild(bubbleDiv);
    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);
    messagesDiv.appendChild(messageDiv);
    
    // Smooth scroll
    messagesDiv.scrollTo({
        top: messagesDiv.scrollHeight,
        behavior: 'smooth'
    });
    
    return messageDiv;
}

function addSystemMessage(content) {
    addMessage(content, 'system', 'ℹ️');
}

function addUserMessage(content) {
    addMessage(content, 'user', '👤');
}

function addTypingIndicator() {
    const messagesDiv = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message assistant';
    messageDiv.id = 'typingIndicator';
    
    messageDiv.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="message-bubble">
                <div class="typing-indicator">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        </div>
    `;
    
    messagesDiv.appendChild(messageDiv);
    messagesDiv.scrollTo({
        top: messagesDiv.scrollHeight,
        behavior: 'smooth'
    });
    
    return messageDiv;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
}

// Send Message
async function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message || !pdfLoaded) return;

    // Disable input
    input.disabled = true;
    document.getElementById('sendBtn').disabled = true;

    // Add user message
    addUserMessage(message);
    input.value = '';

    // Add analyzing message
    addSystemMessage('🔍 Analyzing your query and searching the document...');

    // Show typing indicator
    addTypingIndicator();

    try {
        const response = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message })
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        let assistantMessage = null;
        let currentContent = '';
        let typingRemoved = false;

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    try {
                        const data = JSON.parse(line.slice(6));

                        if (data.type === 'analysis') {
                            const intentEmoji = {
                                'page_specific': '📄',
                                'broad_summary': '📊',
                                'specific_topic': '🎯',
                                'follow_up': '💬'
                            };
                            const emoji = intentEmoji[data.intent] || '🔍';
                            
                            let msg = `${emoji} **Intent detected:** ${data.intent.replace('_', ' ')}`;
                            if (data.pages && data.pages.length > 0) {
                                msg += ` | **Pages:** ${data.pages.join(', ')}`;
                                
                                // Navigate PDF to first page mentioned
                                const pdfEmbed = document.getElementById('pdfEmbed');
                                if (pdfEmbed) {
                                    pdfEmbed.src = `${currentPdfUrl}#page=${data.pages[0]}&toolbar=1&navpanes=1&scrollbar=1`;
                                }
                            }
                            addSystemMessage(msg);
                        }
                        else if (data.type === 'sources') {
                            const sourceInfo = data.pages.slice(0, 5).map(p => `Page ${p}`).join(', ');
                            const extra = data.pages.length > 5 ? ` +${data.pages.length - 5} more` : '';
                            addSystemMessage(`📚 **Sources used:** ${sourceInfo}${extra}`);
                        }
                        else if (data.type === 'chunk') {
                            // Remove typing indicator on first chunk
                            if (!typingRemoved) {
                                removeTypingIndicator();
                                typingRemoved = true;
                            }

                            if (!assistantMessage) {
                                assistantMessage = addMessage('', 'assistant', '🤖');
                            }
                            
                            currentContent += data.content;
                            
                            // Update message with parsed markdown
                            const textDiv = assistantMessage.querySelector('.message-text');
                            textDiv.innerHTML = parseMarkdown(currentContent);
                            
                            // Auto-scroll
                            const messagesDiv = document.getElementById('chatMessages');
                            messagesDiv.scrollTo({
                                top: messagesDiv.scrollHeight,
                                behavior: 'smooth'
                            });
                        }
                        else if (data.type === 'done') {
                            removeTypingIndicator();
                            // Re-enable input
                            input.disabled = false;
                            document.getElementById('sendBtn').disabled = false;
                            input.focus();
                        }
                        else if (data.type === 'error') {
                            removeTypingIndicator();
                            addSystemMessage('❌ ' + data.message);
                            input.disabled = false;
                            document.getElementById('sendBtn').disabled = false;
                        }
                    } catch (e) {
                        console.error('Error parsing SSE data:', e);
                    }
                }
            }
        }

    } catch (error) {
        console.error('Error:', error);
        removeTypingIndicator();
        addSystemMessage('❌ Error: ' + error.message);
        input.disabled = false;
        document.getElementById('sendBtn').disabled = false;
    }
}

// Enter key to send
document.getElementById('chatInput')?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// Citation click handler - Navigate to page in PDF
document.getElementById('chatMessages')?.addEventListener('click', (e) => {
    if (e.target.classList.contains('citation')) {
        const citationText = e.target.textContent;
        const pageMatch = citationText.match(/Page (\d+)/i);
        if (pageMatch) {
            const pageNum = parseInt(pageMatch[1]);
            const pdfEmbed = document.getElementById('pdfEmbed');
            if (pdfEmbed && currentPdfUrl) {
                pdfEmbed.src = `${currentPdfUrl}#page=${pageNum}&toolbar=1&navpanes=1&scrollbar=1`;
                addSystemMessage(`📍 Navigated to Page ${pageNum}`);
            }
        }
    }
});
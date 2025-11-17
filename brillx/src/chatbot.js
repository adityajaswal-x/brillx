// chat.js
import { Clerk } from '@clerk/clerk-js';

const clerk = new Clerk(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
const API_BASE_URL = 'http://localhost:7777/api';

let conversationId = null;
let chatStarted = false;
let eventSource = null;

// Initialize Clerk
async function initializeClerk() {
    try {
        await clerk.load();
        console.log('Clerk loaded successfully');
        
        if (clerk.user) {
            updateUserInfo(clerk.user);
        }
        
        clerk.addListener(({ user }) => {
            if (user) {
                updateUserInfo(user);
            }
        });
        
    } catch (error) {
        console.error('Failed to initialize Clerk:', error);
    }
}

function updateUserInfo(user) {
    const userAvatar = document.getElementById('user-avatar');
    if (user.imageUrl) {
        userAvatar.src = user.imageUrl;
        userAvatar.style.display = 'block';
    } else {
        userAvatar.src = 'user.png';
        userAvatar.style.display = 'block';
    }
}

// Initialize new chat
async function initializeNewChat() {
    try {
        const response = await fetch(`${API_BASE_URL}/chat/new`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to create new chat');
        }
        
        const data = await response.json();
        conversationId = data.conversationId;
        console.log('New chat created:', conversationId);
        
    } catch (error) {
        console.error('Error creating new chat:', error);
    }
}

// Auto-resize textarea
function autoResize(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
}

document.getElementById('initialInput')?.addEventListener('input', function() {
    autoResize(this);
});

document.getElementById('chatInput')?.addEventListener('input', function() {
    autoResize(this);
});

// Handle Enter key
document.getElementById('initialInput')?.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

document.getElementById('chatInput')?.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

window.useSuggestion = function(text) {
    document.getElementById('initialInput').value = text;
    sendMessage();
}

window.sendMessage = async function() {
    const input = chatStarted ? 
        document.getElementById('chatInput') : 
        document.getElementById('initialInput');
        
    const message = input.value.trim();
    
    if (!message) return;
    
    // Create new chat if not started
    if (!chatStarted) {
        await initializeNewChat();
        document.getElementById('initialView').classList.add('hidden');
        document.getElementById('chatView').classList.add('active');
        chatStarted = true;
    }

    // Add user message
    addMessage(message, 'user');
    input.value = '';
    autoResize(input);

    // Show typing indicator
    showTypingIndicator();
    
    // Send message with streaming
    await sendStreamingMessage(message);
}

async function sendStreamingMessage(message) {
    try {
        const response = await fetch(`${API_BASE_URL}/chat/stream`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                conversationId: conversationId
            })
        });

        if (!response.ok) {
            throw new Error('Failed to send message');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        
        hideTypingIndicator();
        
        // Create message element for streaming response
        const messagesContainer = document.getElementById('messagesContainer');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message ai-message';
        messageDiv.id = 'streaming-message';

        const avatar = document.createElement('div');
        avatar.className = 'message-avatar ai-avatar';
        avatar.textContent = 'AI';

        const content = document.createElement('div');
        content.className = 'message-content';
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);
        messagesContainer.appendChild(messageDiv);

        let fullResponse = '';

        while (true) {
            const { done, value } = await reader.read();
            
            if (done) break;
            
            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');
            
            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const jsonStr = line.slice(6);
                    try {
                        const data = JSON.parse(jsonStr);
                        
                        if (data.error) {
                            content.textContent = 'Error: ' + data.error;
                            break;
                        }
                        
                        if (data.chunk) {
                            fullResponse += data.chunk;
                            content.textContent = fullResponse;
                            messagesContainer.scrollTop = messagesContainer.scrollHeight;
                        }
                        
                        if (data.done) {
                            messageDiv.id = '';  // Remove streaming ID
                            break;
                        }
                    } catch (e) {
                        console.error('Error parsing SSE data:', e);
                    }
                }
            }
        }
        
    } catch (error) {
        console.error('Error sending message:', error);
        hideTypingIndicator();
        addMessage('Sorry, there was an error processing your request.', 'ai');
    }
}

// Alternative: Non-streaming message (if you want to toggle)
async function sendNonStreamingMessage(message) {
    try {
        const response = await fetch(`${API_BASE_URL}/chat/message`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                conversationId: conversationId
            })
        });

        if (!response.ok) {
            throw new Error('Failed to send message');
        }

        const data = await response.json();
        
        hideTypingIndicator();
        addMessage(data.response, 'ai');
        
    } catch (error) {
        console.error('Error sending message:', error);
        hideTypingIndicator();
        addMessage('Sorry, there was an error processing your request.', 'ai');
    }
}

function addMessage(text, sender) {
    const messagesContainer = document.getElementById('messagesContainer');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;

    const avatar = document.createElement('div');
    avatar.className = `message-avatar ${sender}-avatar`;
    
    if (sender === 'user') {
        if (clerk.user?.imageUrl) {
            avatar.innerHTML = `<img src="${clerk.user.imageUrl}" alt="User Profile" class="profile-img user-avatar" onerror="this.style.display='none'" />`;
        } else {
            avatar.innerHTML = `<img src="images/user.png" alt="User Profile" class="profile-img user-avatar" onerror="this.style.display='none'" />`;
        }
    } else {
        avatar.textContent = 'AI';
    }

    const content = document.createElement('div');
    content.className = 'message-content';
    content.textContent = text;

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    messagesContainer.appendChild(messageDiv);
    
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function showTypingIndicator() {
    const messagesContainer = document.getElementById('messagesContainer');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message ai-message';
    typingDiv.id = 'typingIndicator';

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar ai-avatar';
    avatar.textContent = 'AI';

    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';

    typingDiv.appendChild(avatar);
    typingDiv.appendChild(indicator);
    messagesContainer.appendChild(typingDiv);

    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function hideTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

async function startNewChat() {
    // Clear current chat
    chatStarted = false;
    conversationId = null;
    
    document.getElementById('messagesContainer').innerHTML = '';
    document.getElementById('initialView').classList.remove('hidden');
    document.getElementById('chatView').classList.remove('active');
    document.getElementById('initialInput').value = '';
    document.getElementById('chatInput').value = '';
    
    // Initialize new conversation
    await initializeNewChat();
}

// Expose to global scope
window.startNewChat = startNewChat;

// Initialize on load
initializeClerk();

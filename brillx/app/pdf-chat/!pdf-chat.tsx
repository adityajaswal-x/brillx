"use client";

import React, { useState, useRef, useEffect, ChangeEvent } from 'react';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import styles from "./pdf-chat.module.css";

// Types
interface Message {
  id: string;
  content: string;
  type: 'user' | 'assistant' | 'system';
  avatar: string;
}

interface UploadResponse {
  success: boolean;
  filename?: string;
  total_pages?: number;
  total_chunks?: number;
}

interface StreamData {
  type: 'analysis' | 'sources' | 'chunk' | 'done' | 'error';
  intent?: string;
  pages?: number[];
  content?: string;
  message?: string;
}

export default function PdfChatPage() {
  // API Configuration
  const API_URL = 'http://localhost:7777';
  
  // State
  const [pdfLoaded, setPdfLoaded] = useState<boolean>(false);
  const [currentPdfUrl, setCurrentPdfUrl] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: '👋 Welcome to BrillX AI! Upload a PDF document to start chatting. I\'ll help you understand and extract information from your document with intelligent context-aware responses.',
      type: 'system',
      avatar: 'i'
    }
  ]);
  const [inputValue, setInputValue] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [pdfInfo, setPdfInfo] = useState<string>('No PDF loaded');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  
  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatMessagesRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTo({
        top: chatMessagesRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isTyping]);

  // Parse markdown with citation styling
  const parseMarkdownContent = (content: string) => {
    // Convert markdown-style citations to styled spans
    const citationPattern = /【(.*?)】/g;
    const parts = content.split(citationPattern);
    
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        // This is a citation
        return (
          <span 
            key={index} 
            className={styles["citation"]} 
            onClick={() => handleCitationClick(part)}
            style={{ cursor: 'pointer' }}
          >
            [{part}]
          </span>
        );
      }
      return part;
    }).join('');
  };

  // Handle citation clicks - Navigate to page in PDF
  const handleCitationClick = (citationText: string) => {
    const pageMatch = citationText.match(/Page (\d+)/i);
    if (pageMatch && currentPdfUrl) {
      const pageNum = parseInt(pageMatch[1]);
      const pdfEmbed = document.getElementById('pdfEmbed') as HTMLEmbedElement;
      if (pdfEmbed) {
        pdfEmbed.src = `${currentPdfUrl}#page=${pageNum}&toolbar=1&navpanes=1&scrollbar=1`;
        addMessage(
          `📍 Navigated to Page ${pageNum}`,
          'system',
          'ℹ️'
        );
      }
    }
  };

  // Add message helper
  const addMessage = (content: string, type: 'user' | 'assistant' | 'system', avatar: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      type,
      avatar
    };
    setMessages(prev => [...prev, newMessage]);
  };

  // Update last message (for streaming)
  const updateLastMessage = (content: string) => {
    setMessages(prev => {
      const newMessages = [...prev];
      if (newMessages.length > 0) {
        newMessages[newMessages.length - 1].content = content;
      }
      return newMessages;
    });
  };

  // Load Native PDF Viewer
  const loadNativePDFViewer = (url: string) => {
    const container = document.getElementById('pdfViewerContainer');
    if (container) {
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
  };

  // File Upload Handler
  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    addMessage('📤 Uploading and processing PDF... Please wait.', 'system', 'ℹ️');

    try {
      const response = await fetch(`${API_URL}/upload_pdf`, {
        method: 'POST',
        body: formData
      });

      const data: UploadResponse = await response.json();

      if (data.success && data.filename && data.total_pages && data.total_chunks) {
        setPdfLoaded(true);
        setPdfInfo(`📄 ${data.filename} (${data.total_chunks} chunks)`);
        
        addMessage(
          `✅ **PDF loaded successfully!** ${data.total_pages} pages indexed with ${data.total_chunks} text chunks.`,
          'system',
          'ℹ️'
        );

        // Load PDF in native viewer
        const pdfUrl = `${API_URL}/pdf_file?t=${Date.now()}`;
        setCurrentPdfUrl(pdfUrl);
        loadNativePDFViewer(pdfUrl);
      } else {
        addMessage('❌ Failed to process PDF. Please try again.', 'system', 'ℹ️');
      }
    } catch (error) {
      console.error('Error:', error);
      addMessage(`❌ Error uploading PDF: ${(error as Error).message}`, 'system', 'ℹ️');
    } finally {
      setIsUploading(false);
    }
  };

  // Send Message
  const sendMessage = async () => {
    const message = inputValue.trim();
    
    if (!message || !pdfLoaded || isTyping) return;

    // Add user message
    addMessage(message, 'user', '👤');
    setInputValue('');
    setIsTyping(true);

    // Add analyzing message
    addMessage('🔍 Analyzing your query and searching the document...', 'system', 'ℹ️');

    // Add initial assistant message for streaming
    addMessage('', 'assistant', '🤖');

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message })
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('Failed to get response reader');
      }

      let currentContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data: StreamData = JSON.parse(line.slice(6));

              if (data.type === 'analysis') {
                const intentEmoji: Record<string, string> = {
                  'page_specific': '📄',
                  'broad_summary': '📊',
                  'specific_topic': '🎯',
                  'follow_up': '💬'
                };
                const emoji = intentEmoji[data.intent || ''] || '🔍';
                
                let msg = `${emoji} **Intent detected:** ${data.intent?.replace('_', ' ')}`;
                if (data.pages && data.pages.length > 0) {
                  msg += ` | **Pages:** ${data.pages.join(', ')}`;
                  
                  // Navigate PDF to first page mentioned
                  const pdfEmbed = document.getElementById('pdfEmbed') as HTMLEmbedElement;
                  if (pdfEmbed && currentPdfUrl) {
                    pdfEmbed.src = `${currentPdfUrl}#page=${data.pages[0]}&toolbar=1&navpanes=1&scrollbar=1`;
                  }
                }
                addMessage(msg, 'system', 'ℹ️');
              }
              else if (data.type === 'sources') {
                const sourceInfo = data.pages?.slice(0, 5).map(p => `Page ${p}`).join(', ') || '';
                const extra = data.pages && data.pages.length > 5 ? ` +${data.pages.length - 5} more` : '';
                addMessage(`📚 **Sources used:** ${sourceInfo}${extra}`, 'system', 'ℹ️');
              }
              else if (data.type === 'chunk') {
                currentContent += data.content || '';
                updateLastMessage(currentContent);
              }
              else if (data.type === 'done') {
                setIsTyping(false);
              }
              else if (data.type === 'error') {
                addMessage('❌ ' + (data.message || 'An error occurred'), 'system', 'ℹ️');
                setIsTyping(false);
              }
            } catch (e) {
              console.error('Error parsing SSE data:', e);
            }
          }
        }
      }

    } catch (error) {
      console.error('Error:', error);
      addMessage(`❌ Error: ${(error as Error).message}`, 'system', 'ℹ️');
      setIsTyping(false);
    }
  };

  // Handle Enter key
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className={styles["container"]}>
      {/* Header */}
      <div className={styles["header"]}>
        <div className={styles["header-left"]}>
          <div className={styles["logo"]}>BX</div>
          <h1>PDF Chat - BrillX AI</h1>
        </div>
        <div className={styles["header-right"]}>
          <input 
            type="file" 
            ref={fileInputRef}
            accept=".pdf" 
            style={{display: "none"}} 
            onChange={handleFileUpload}
          />
          <button 
            className={styles["upload-btn"]} 
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            <span>📁</span> {isUploading ? 'Uploading...' : 'Upload PDF'}
          </button>
          <span className={styles["pdf-info"]}>{pdfInfo}</span>
        </div>
      </div>

      {/* Main Content */}
      <div className={styles["main-content"]}>
        {/* PDF Panel */}
        <div className={styles["pdf-panel"]}>
          {/* <div className={styles["panel-header"]}>
            <div>
              <span>📄</span> PDF Document
            </div>
          </div> */}
          <div 
            className={styles["pdf-viewer-container"]} 
            id="pdfViewerContainer"
          >
            <div className={styles["pdf-placeholder"]}>
              <div className={styles["pdf-placeholder-icon"]}>📄</div>
              <h3>No PDF Uploaded</h3>
              <p>
                Upload a PDF document to start chatting with BrillX AI.<br />
                You'll be able to view the entire document here and ask questions about its content.
              </p>
            </div>
          </div>
        </div>

        {/* Chat Panel */}
        <div className={styles["chat-panel"]}>
          {/* <div className={styles["panel-header"]}>
            <span>🤖</span> BrillX AI Assistant
          </div> */}
          <div 
            className={styles["chat-messages"]} 
            ref={chatMessagesRef}
          >
            {messages.map((msg) => (
              <div key={msg.id} className={`${styles["message"]} ${styles[msg.type]}`}>
                <div className={styles["message-avatar"]}>{msg.avatar}</div>
                <div className={styles["message-content"]}>
                  <div className={styles["message-bubble"]}>
                    <div className={styles["message-text"]}>
                      {msg.type === 'assistant' ? (
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm, remarkBreaks]}
                          components={{
                            code({ node, inline, className, children, ...props }: any) {
                              const match = /language-(\w+)/.exec(className || '');
                              return !inline && match ? (
                                <SyntaxHighlighter
                                  style={vscDarkPlus}
                                  language={match[1]}
                                  PreTag="div"
                                  {...props}
                                >
                                  {String(children).replace(/\n$/, '')}
                                </SyntaxHighlighter>
                              ) : (
                                <code className={className} {...props}>
                                  {children}
                                </code>
                              );
                            }
                          }}
                        >
                          {msg.content}
                        </ReactMarkdown>
                      ) : (
                        <div dangerouslySetInnerHTML={{ __html: msg.content }} />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className={`${styles["message"]} ${styles["assistant"]}`}>
                <div className={styles["message-avatar"]}>🤖</div>
                <div className={styles["message-content"]}>
                  <div className={styles["message-bubble"]}>
                    <div className={styles["typing-indicator"]}>
                      <div className={styles["typing-dot"]}></div>
                      <div className={styles["typing-dot"]}></div>
                      <div className={styles["typing-dot"]}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className={styles["chat-input-area"]}>
            <input 
              type="text" 
              className={styles["chat-input"]} 
              ref={chatInputRef}
              placeholder="Ask questions about your PDF document..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={!pdfLoaded || isTyping}
            />
            <button 
              className={styles["send-btn"]} 
              onClick={sendMessage}
              disabled={!pdfLoaded || isTyping || !inputValue.trim()}
            >
              Send ➤
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

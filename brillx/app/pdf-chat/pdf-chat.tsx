"use client";

import React, { useState, useRef, useEffect, ChangeEvent } from 'react';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import styles from "./pdf-chat.module.css";

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/cjs/styles/prism';

import { marked } from 'marked';

export default function PdfChatPage() {
  useEffect(() => {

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
  let currentPdfUrl:any = null;

  // Load Native PDF Viewer
  function loadNativePDFViewer(url:any) {
      const container:any = document.getElementById('pdfViewerContainer');
      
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
  document.getElementById('fileInput')?.addEventListener('change', async (e:any) => {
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

              (document.getElementById('pdfInfo') as any).textContent = 
                  `📄 ${data.filename} (${data.total_chunks} chunks)`;
              
              addSystemMessage(
                  `✅ **PDF loaded successfully!** ${data.total_pages} pages indexed with ${data.total_chunks} text chunks.`
              );

              // Enable chat
              (document.getElementById('chatInput') as any).disabled = false;
              (document.getElementById('sendBtn') as any).disabled = false;

              // Load PDF in native viewer
              currentPdfUrl = `${API_URL}/pdf_file?t=${Date.now()}`;
              loadNativePDFViewer(currentPdfUrl);

          } else {
              addSystemMessage('❌ Failed to process PDF. Please try again.');
          }
      } catch (error: any) {
          console.error('Error:', error);
          addSystemMessage('❌ Error uploading PDF: ' + error.message);
      }
  });

  // Message Functions
  function parseMarkdown(text: any) {
      // Convert markdown-style citations to styled spans
      text = text.replace(/【(.*?)】/g, '<span class="citation">[$1]</span>');
      
      // Parse markdown
      let html = marked.parse(text);
      
      return html;
  }

  function addMessage(content: any, type: any, avatar: any) {
      const messagesDiv: any = document.getElementById('chatMessages');
      const messageDiv: any = document.createElement('div');
      messageDiv.className = `${styles['message']} ${type}`;
      
      const avatarDiv: any = document.createElement('div');
      avatarDiv.className = `${styles['message-avatar']}`;
      avatarDiv.textContent = avatar || (type === 'user' ? '👤' : '🤖');
      
      const contentDiv: any = document.createElement('div');
      contentDiv.className = `${styles['message-content']}`;
      
      const bubbleDiv: any = document.createElement('div');
      bubbleDiv.className = `${styles['message-bubble']}`;
      
      const textDiv: any = document.createElement('div');
      textDiv.className = `${styles['message-text']}`;
      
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

  function addSystemMessage(content: any) {
      addMessage(content, 'system', 'ℹ️');
  }

  function addUserMessage(content: any) {
      addMessage(content, 'user', '👤');
  }

  function addTypingIndicator() {
      const messagesDiv: any = document.getElementById('chatMessages');
      const messageDiv: any = document.createElement('div');
      messageDiv.className = `${styles['message assistant']}`;
      messageDiv.id = 'typingIndicator';
      
      messageDiv.innerHTML = `
        <div class="${styles.messageAvatar}">🤖</div>
        <div class="${styles.messageContent}">
          <div class="${styles.messageBubble}">
            <div class="${styles.typingIndicator}">
              <div class="${styles.typingDot}"></div>
              <div class="${styles.typingDot}"></div>
              <div class="${styles.typingDot}"></div>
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
      const input:any = document.getElementById('chatInput');
      const message:any = input.value.trim();
      
      if (!message || !pdfLoaded) return;

      // Disable input
      input.disabled = true;
      (document.getElementById('sendBtn') as any).disabled = true;

      // Add user message
      addUserMessage(message);
      input.value = '';

      // Add analyzing message
      addSystemMessage('🔍 Analyzing your query and searching the document...');

      // Show typing indicator
      addTypingIndicator();

      try {
          const response:any = await fetch(`${API_URL}/chat`, {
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
                          const data = JSON.parse(line.slice(6)+"\n");

                          if (data.type === 'analysis') {
                              const intentEmoji:any = {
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
                                //   const pdfEmbed = document.getElementById('pdfEmbed');
                                //   if (pdfEmbed) {
                                //       pdfEmbed.src = `${currentPdfUrl}#page=${data.pages[0]}&toolbar=1&navpanes=1&scrollbar=1`;
                                //   }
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
                            //   const formattedContent = currentContent.replace(/\n/g, '<br>');
                              // Update message with parsed markdown
                              const textDiv:any = assistantMessage.querySelector(`.${styles['message-text']}`);
                              textDiv.innerHTML = parseMarkdown(currentContent);
                              
                              // Auto-scroll
                              const messagesDiv:any = document.getElementById('chatMessages');
                              messagesDiv.scrollTo({
                                  top: messagesDiv.scrollHeight,
                                  behavior: 'smooth'
                              });
                          }
                          else if (data.type === 'done') {
                              removeTypingIndicator();
                              // Re-enable input
                              input.disabled = false;
                              (document.getElementById('sendBtn') as any).disabled = false;
                              input.focus();
                          }
                          else if (data.type === 'error') {
                              removeTypingIndicator();
                              addSystemMessage('❌ ' + data.message);
                              input.disabled = false;
                              (document.getElementById('sendBtn') as any).disabled = false;
                          }
                      } catch (e) {
                          console.error('Error parsing SSE data:', e);
                      }
                  }
              }
          }

      } catch (error:any) {
          console.error('Error:', error);
          removeTypingIndicator();
          addSystemMessage('❌ Error: ' + error.message);
          input.disabled = false;
          (document.getElementById('sendBtn') as any).disabled = false;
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
//   document.getElementById('chatMessages')?.addEventListener('click', (e) => {
//       if (e.target.classList.contains('citation')) {
//           const citationText = e.target.textContent;
//           const pageMatch = citationText.match(/Page (\d+)/i);
//           if (pageMatch) {
//               const pageNum = parseInt(pageMatch[1]);
//               const pdfEmbed = document.getElementById('pdfEmbed');
//               if (pdfEmbed && currentPdfUrl) {
//                   pdfEmbed.src = `${currentPdfUrl}#page=${pageNum}&toolbar=1&navpanes=1&scrollbar=1`;
//                   addSystemMessage(`📍 Navigated to Page ${pageNum}`);
//               }
//           }
//       }
//   });
  });

  return (
    <>
    <div className={styles["container"]}>
        {/* <!-- Header --> */}
        <div className={styles["header"]}>
            <div className={styles["header-left"]}>
                <div className={styles["logo"]}>BX</div>
                <h1>PDF Chat - BrillX AI</h1>
            </div>
            <div className={styles["header-right"]}>
                <input type="file" id="fileInput" accept=".pdf" style={{display: "none"}} />
                <button className={styles["upload-btn"]} onClick={() => {(document.getElementById('fileInput') as any).click()}}>
                    <span>📁</span> Upload PDF
                </button>
                <span className={styles["pdf-info"]} id="pdfInfo">No PDF loaded</span>
            </div>
        </div>

        {/* <!-- Main Content --> */}
        <div className={styles["main-content"]}>
            {/* <!-- PDF Panel --> */}
            <div className={styles["pdf-panel"]}>
                {/* <div className={styles["panel-header"]}>
                    <div>
                        <span>📄</span> PDF Document
                    </div>
                </div> */}
                <div className={styles["pdf-viewer-container"]} id="pdfViewerContainer">
                    <div className={styles["pdf-placeholder"]}>
                        <div className={styles["pdf-placeholder-icon"]}>📄</div>
                        <h3>No PDF Uploaded</h3>
                        <p>Upload a PDF document to start chatting with BrillX AI.<br />
                        You'll be able to view the entire document here and ask questions about its content.</p>
                    </div>
                </div>
            </div>

            {/* <!-- Chat Panel --> */}
            <div className={styles["chat-panel"]}>
                {/* <div className={styles["panel-header"]}>
                    <span>🤖</span> BrillX AI Assistant
                </div> */}
                <div className={styles["chat-messages"]} id="chatMessages">
                    <div className={styles["message system"]}>
                        <div className={styles["message-avatar"]}>ℹ️</div>
                        <div className={styles["message-content"]}>
                            <div className={styles["message-bubble"]}>
                                <div className={styles["message-text"]}>
                                    👋 Welcome to BrillX AI! Upload a PDF document to start chatting. 
                                    I'll help you understand and extract information from your document with intelligent context-aware responses.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className={styles["chat-input-area"]}>
                    <input 
                        type="text" 
                        className={styles["chat-input"]} 
                        id="chatInput" 
                        placeholder="Ask questions about your PDF document..."
                        disabled
                    />
                    <button className={styles["send-btn"]} id="sendBtn" disabled onClick={() => {sendMessage()}}>
                        Send ➤
                    </button>
                </div>
            </div>
        </div>
    </div>
    </>
  );
}

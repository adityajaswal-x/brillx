"use client";

import React, { useState, useRef, useEffect } from 'react';
import { UserButton } from "@clerk/nextjs";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import styles from "./ai-mentor.module.css";

const API_BASE_URL = 'http://localhost:7777/api';

interface Message {
  text: string;
  sender: 'user' | 'ai';
}

export default function AIMentorPage() {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [chatStarted, setChatStarted] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [initialInput, setInitialInput] = useState<string>('');
  const [chatInput, setChatInput] = useState<string>('');
  const [streamingMessage, setStreamingMessage] = useState<string>('');
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const initialTextareaRef = useRef<HTMLTextAreaElement>(null);
  const chatTextareaRef = useRef<HTMLTextAreaElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize new chat
  const initializeNewChat = async (): Promise<string | null> => {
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
      setConversationId(data.conversationId);
      return data.conversationId;
      
    } catch (error) {
      console.error('Error creating new chat:', error);
      return null;
    }
  };

  // Auto-resize textarea
  const autoResize = (textarea: HTMLTextAreaElement) => {
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 200) + 'px';
  };

  useEffect(() => {
    if (initialTextareaRef.current) {
      autoResize(initialTextareaRef.current);
    }
  }, [initialInput]);

  useEffect(() => {
    if (chatTextareaRef.current) {
      autoResize(chatTextareaRef.current);
    }
  }, [chatInput]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages, isTyping, streamingMessage]);

  // Handle Enter key
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Use suggestion
  const useSuggestion = (text: string) => {
    setInitialInput(text);
    setTimeout(() => sendMessage(), 0);
  };

  // Send message
  const sendMessage = async () => {
    const message = chatStarted ? chatInput.trim() : initialInput.trim();
    
    if (!message) return;
    
    let currentConversationId = conversationId;
    
    if (!chatStarted) {
      currentConversationId = await initializeNewChat();
      if (!currentConversationId) {
        console.error('Failed to initialize chat');
        return;
      }
      setChatStarted(true);
    }

    setMessages(prev => [...prev, { text: message, sender: 'user' }]);
    
    if (chatStarted) {
      setChatInput('');
    } else {
      setInitialInput('');
    }

    setIsTyping(true);
    await sendStreamingMessage(message, currentConversationId);
  };

  // Send streaming message
  const sendStreamingMessage = async (message: string, convId: string | null) => {
    try {
      const response = await fetch(`${API_BASE_URL}/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message,
          conversationId: convId
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();
      
      setIsTyping(false);
      setIsStreaming(true);
      setStreamingMessage('');
      
      let fullResponse = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;
        
        const chunk = decoder.decode(value).replace(/ByteXL/gi, "BrillX").replace(/bytexl/gi, "BrillX");
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.slice(6);
            try {
              const data = JSON.parse(jsonStr);
              
              if (data.error) {
                setStreamingMessage('Error: ' + data.error);
                break;
              }
              
              if (data.chunk) {
                fullResponse += data.chunk + "\n";
                setStreamingMessage(fullResponse);
              }
              
              if (data.done) {
                setMessages(prev => [...prev, { text: fullResponse, sender: 'ai' }]);
                setStreamingMessage('');
                setIsStreaming(false);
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
      setIsTyping(false);
      setIsStreaming(false);
      setMessages(prev => [...prev, { 
        text: 'Sorry, there was an error processing your request.', 
        sender: 'ai' 
      }]);
    }
  };

  // Custom markdown components for styling
  const MarkdownComponents = {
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
    },
  };

  const handleTextToSpeech = async (text: any) => {
    // If audio is playing, pause it
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setIsPlaying(false);
      return;
    }
    (document.getElementById("ttsBtn") as HTMLButtonElement).disabled = true;
    
    try {
      setIsPlaying(true);
      
      const response = await fetch(`${API_BASE_URL}/text-to-speech`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text,
          voice: 'af_bella',
          lang: 'en-us',
          speed: 1.0
        })
      });
  
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
  
      (document.getElementById("ttsBtn") as HTMLButtonElement).disabled = false;

      const data = await response.json();
      
      // Create and store audio in ref
      const audio = new Audio(`data:audio/wav;base64,${data.audio_base64}`);
      audioRef.current = audio;
      
      audio.addEventListener('ended', () => {
        setIsPlaying(false);
        audioRef.current = null;
      });
      
      audio.addEventListener('error', (e) => {
        console.error('Audio playback error:', e);
        setIsPlaying(false);
        audioRef.current = null;
      });
      
      await audio.play();
      
    } catch (error) {
      console.error('Error in text-to-speech:', error);
      setIsPlaying(false);
      audioRef.current = null;
    }
  };


    const handleTextToSpeechStream = async (text:any) => {
      if (isPlaying) return;
      
      try {
        setIsPlaying(true);
        
        const response = await fetch(`${API_BASE_URL}/text-to-speech`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: text,
            voice: 'af_bella',
            lang: 'en-us',
            speed: 1.0
          })
        });
    
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
    
        // Get the audio blob
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        
        const audio = new Audio(audioUrl);
        
        audio.addEventListener('ended', () => {
          URL.revokeObjectURL(audioUrl);
          setIsPlaying(false);
        });
        
        audio.addEventListener('error', (e) => {
          console.error('Audio playback error:', e);
          URL.revokeObjectURL(audioUrl);
          setIsPlaying(false);
        });
        
        await audio.play();
        
      } catch (error) {
        console.error('Error in text-to-speech:', error);
        setIsPlaying(false);
      }
    };

  return (
    <div className={"main-content"}>
      <div className={styles["chat-container"]}>
        {/* Initial View */}
        <div 
          className={`${styles["initial-view"]} ${chatStarted ? styles["hidden"] : ''}`}
        >
          <div className={styles["welcome-section"]}>
            <h1>Hello! How can I help you today?</h1>
            <p>Ask me anything about your courses, or get personalized learning recommendations</p>
          </div>

          <div className={styles["input-container"]}>
            <div className={styles["input-wrapper"]}>
              <textarea 
                ref={initialTextareaRef}
                className={styles["chat-input"]} 
                placeholder="Message BrillX AI..."
                rows={1}
                value={initialInput}
                onChange={(e) => setInitialInput(e.target.value)}
                onKeyDown={handleKeyDown}
              ></textarea>
              <button className={styles["send-button"]} onClick={sendMessage}>
                <i className="fas fa-paper-plane"></i>
              </button>
            </div>
          </div>

          <div className={styles["suggestion-cards"]}>
            <div 
              className={styles["suggestion-card"]} 
              onClick={() => useSuggestion('Explain machine learning basics')}
            >
              <h4>🤖 Machine Learning</h4>
              <p>Explain the basics of machine learning</p>
            </div>
            <div 
              className={styles["suggestion-card"]} 
              onClick={() => useSuggestion('Create a web development roadmap')}
            >
              <h4>🌐 Web Development</h4>
              <p>Create a learning roadmap for web development</p>
            </div>
            <div 
              className={styles["suggestion-card"]} 
              onClick={() => useSuggestion('How to analyze data with Python?')}
            >
              <h4>📊 Data Analysis</h4>
              <p>How to analyze data with Python?</p>
            </div>
            <div 
              className={styles["suggestion-card"]} 
              onClick={() => useSuggestion('Best practices for React')}
            >
              <h4>⚛️ React Tips</h4>
              <p>What are the best practices for React?</p>
            </div>
          </div>
        </div>

        {/* Chat View */}
        <div 
          className={`${styles["chat-view"]} ${chatStarted ? styles["active"] : ''}`}
        >
          <div 
            ref={messagesContainerRef}
            className={styles["messages-container"]}
          >
            {messages.map((msg, index) => (
              <div key={index} className={`${styles["message"]} ${styles[`${msg.sender}-message`]}`}>
                <div className={`${styles["message-avatar"]} ${styles[`${msg.sender}-avatar`]}`}>
                  {msg.sender === 'user' ? '👤' : '🤖'}
                </div>

                <div className={styles["message-content"]}>
                  {msg.sender === 'ai' ? (
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm]}
                      rehypePlugins={[rehypeRaw]}
                      components={MarkdownComponents}
                    >
                      {msg.text}
                    </ReactMarkdown>
                  ) : (
                    <p>{msg.text}</p>
                  )}
                </div>
                {msg.sender === 'user' ? '' : 
                  <button className={`${styles["talk-icon"]}`} id="ttsBtn" onClick={() => handleTextToSpeech(msg.text)}>🔊</button>
                }
                  
              </div>
            ))}

            {isTyping && (
              <div className={`${styles["message"]} ${styles["ai-message"]}`}>
                <div className={`${styles["message-avatar"]} ${styles["ai-avatar"]}`}>
                  🤖
                </div>
                <div className={styles["typing-indicator"]}>
                  <div className={styles["typing-dot"]}></div>
                  <div className={styles["typing-dot"]}></div>
                  <div className={styles["typing-dot"]}></div>
                </div>
              </div>
            )}

            {isStreaming && streamingMessage && (
              <div className={`${styles["message"]} ${styles["ai-message"]}`}>
                <div className={`${styles["message-avatar"]} ${styles["ai-avatar"]}`}>
                  🤖
                </div>
                <div className={styles["message-content"]}>
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw]}
                    components={MarkdownComponents}
                  >
                    {streamingMessage}
                  </ReactMarkdown>
                </div>
              </div>
            )}
          </div>

          <div className={styles["input-container"]}>
            <div className={styles["input-wrapper"]}>
              <textarea 
                ref={chatTextareaRef}
                className={styles["chat-input"]} 
                placeholder="Type your message..."
                rows={1}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={handleKeyDown}
              ></textarea>
              <button className={styles["send-button"]} onClick={sendMessage}>
                <i className="fas fa-paper-plane"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

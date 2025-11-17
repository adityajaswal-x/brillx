"use client";

import React, { useState, useRef, useEffect, ChangeEvent } from 'react';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import styles from "./help-support.module.css";


export default function HelpSupportPage() {
  
    const [faqs, setFaqs] = useState([
        { question: "How do I reset my password?", answer: "You can reset your password by clicking on \"Forgot Password\" on the login page. You'll receive an email with instructions to create a new password. If you don't receive the email, check your spam folder or contact support.", open: false },
        { question: "Can I download course materials for offline use?", answer: "Yes, most course materials can be downloaded for offline use. Look for the download icon next to each resource. Some materials may have restrictions based on the instructor's preferences.", open: false },
        { question: "How do I contact my instructor?", answer: "You can contact your instructor through the messaging system within each course. Go to the course page and look for the \"Instructor\" or \"Messages\" section. Most instructors respond within 24-48 hours.", open: false },
        { question: "What should I do if I'm having technical issues?", answer: "First, try refreshing the page and clearing your browser cache. If the issue persists, check our status page for any ongoing system issues. For persistent problems, contact our technical support team through this help form.", open: false },
        { question: "How do I get a certificate for a completed course?", answer: "Certificates are automatically generated when you complete all course requirements, including assignments, tests, and achieving a passing grade. You can download your certificate from the \"My Certificates\" section in your dashboard.", open: false }
    ]);

    const [showSuccess, setShowSuccess] = useState(false);
    const [formData, setFormData] = useState({
        queryType: '',
        firstName: '',
        lastName: '',
        email: '',
        subject: '',
        message: ''
    });
    const [selectedFiles, setSelectedFiles] = useState({ image: null, attachment: null });

    // Toggle FAQ accordion
    const toggleFAQ = (index) => {
        setFaqs(faqs.map((faq, i) => ({
            ...faq,
            open: i === index ? !faq.open : false
        })));
    };

    // Open live chat
    const openLiveChat = () => {
        console.log('Opening live chat...');
        // Implement live chat functionality (e.g., open chat widget)
        alert('Live chat feature will be available soon!');
    };

    // Schedule call
    const scheduleCall = () => {
        console.log('Scheduling call...');
        // Implement call scheduling functionality
        alert('Call scheduling feature will be available soon!');
    };

    // Handle form input changes
    const handleInputChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [id]: value
        }));
    };

    // Handle file selection
    const handleFileChange = (e, fileType) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFiles(prev => ({
                ...prev,
                [fileType]: e.target.files[0]
            }));
            console.log(`${fileType} selected:`, e.target.files[0].name);
        }
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        console.log('Form submitted:', formData);
        console.log('Selected files:', selectedFiles);

        // Create FormData for file upload
        const submitData = new FormData();
        Object.keys(formData).forEach(key => {
            submitData.append(key, formData[key]);
        });

        // Append files if selected
        if (selectedFiles.image) {
            submitData.append('image', selectedFiles.image);
        }
        if (selectedFiles.attachment) {
            submitData.append('attachment', selectedFiles.attachment);
        }

        try {
            // Replace with your actual API endpoint
            // const response = await fetch('/api/support/query', {
            //     method: 'POST',
            //     body: submitData
            // });
            // const data = await response.json();
            
            // Simulate success
            setShowSuccess(true);
            
            // Reset form
            setFormData({
                queryType: '',
                firstName: '',
                lastName: '',
                email: '',
                subject: '',
                message: ''
            });
            setSelectedFiles({ image: null, attachment: null });

            // Hide success message after 5 seconds
            setTimeout(() => {
                setShowSuccess(false);
            }, 5000);
        } catch (error) {
            console.error('Error submitting form:', error);
            alert('Failed to submit query. Please try again.');
        }
    };

  return (
    <>
      <div className={styles["main-content"]} id="mainContent">
            {/* <!-- Help & Support Page --> */}
            <div className={`${styles.page} ${styles.active}`} id="help-support">
                <div className={styles["page-header"]}>
                    <div className={styles["header-content"]}>
                        <div>
                            <h2>Help & Support</h2>
                            <p>Get assistance, learn about our policies, and find answers to common questions</p>
                        </div>
                        <div className={styles["header-actions"]}>
                            <button className={`${styles.btn} ${styles["btn-outline"]}`} onClick={openLiveChat}>
                                <i className="fas fa-comments"></i> Live Chat
                            </button>
                            <button className={styles.btn} onClick={scheduleCall}>
                                <i className="fas fa-phone"></i> Schedule Call
                            </button>
                        </div>
                    </div>
                </div>

                <div className={styles["help-container"]}>
                    <div className={styles["help-content"]}>
                        {/* <!-- Rules & Regulations Section --> */}
                        <div className={styles.section}>
                            <div className={styles["section-header"]}>
                                <h3><i className="fas fa-gavel"></i> Rules & Regulations</h3>
                                <p>Please familiarize yourself with our community guidelines and policies</p>
                            </div>
                            <div className={styles["rules-list"]}>
                                <div className={styles["rule-item"]}>
                                    <div className={styles["rule-icon"]}>
                                        <i className="fas fa-user-shield"></i>
                                    </div>
                                    <div className={styles["rule-content"]}>
                                        <h4>Respectful Behavior</h4>
                                        <p>All users must maintain respectful and professional communication. Harassment, bullying, or discrimination of any kind will not be tolerated.</p>
                                    </div>
                                </div>
                                <div className={styles["rule-item"]}>
                                    <div className={styles["rule-icon"]}>
                                        <i className="fas fa-brain"></i>
                                    </div>
                                    <div className={styles["rule-content"]}>
                                        <h4>Academic Integrity</h4>
                                        <p>Plagiarism and academic dishonesty are strictly prohibited. All submitted work must be your own, with proper attribution when using external sources.</p>
                                    </div>
                                </div>
                                <div className={styles["rule-item"]}>
                                    <div className={styles["rule-icon"]}>
                                        <i className="fas fa-lock"></i>
                                    </div>
                                    <div className={styles["rule-content"]}>
                                        <h4>Privacy & Security</h4>
                                        <p>Protect your account credentials and respect the privacy of others. Do not share personal information without consent.</p>
                                    </div>
                                </div>
                                <div className={styles["rule-item"]}>
                                    <div className={styles["rule-icon"]}>
                                        <i className="fas fa-file-alt"></i>
                                    </div>
                                    <div className={styles["rule-content"]}>
                                        <h4>Content Guidelines</h4>
                                        <p>All shared content must be appropriate and relevant to learning. Inappropriate, offensive, or spam content will be removed.</p>
                                    </div>
                                </div>
                                <div className={styles["rule-item"]}>
                                    <div className={styles["rule-icon"]}>
                                        <i className="fas fa-users"></i>
                                    </div>
                                    <div className={styles["rule-content"]}>
                                        <h4>Collaboration Policy</h4>
                                        <p>Collaboration is encouraged for learning, but individual assignments must be completed independently unless otherwise specified.</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* <!-- FAQ Section --> */}
                        <div className={styles.section}>
                            <div className={styles["section-header"]}>
                                <h3><i className="fas fa-question-circle"></i> Frequently Asked Questions</h3>
                                <p>Find quick answers to common questions about BrillX</p>
                            </div>
                            <div className={styles["faq-list"]}>
                                {faqs.map((faq, index) => (
                                    <div key={index} className={styles["faq-item"]}>
                                        <div 
                                            className={styles["faq-question"]} 
                                            onClick={() => toggleFAQ(index)}
                                        >
                                            {faq.question}
                                            <i className={`fas fa-chevron-down ${styles["faq-toggle"]} ${faq.open ? styles.rotate : ''}`}></i>
                                        </div>
                                        <div className={`${styles["faq-answer"]} ${faq.open ? 'active' : ''}`}>
                                            {faq.answer}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* <!-- Contact Form Section --> */}
                        <div className={styles.section}>
                            <div className={styles["section-header"]}>
                                <h3><i className="fas fa-envelope"></i> Send Us a Query</h3>
                                <p>Can't find what you're looking for? Send us a message and we'll get back to you within 24 hours</p>
                            </div>
                            
                            {/* <!-- Success Message --> */}
                            {showSuccess && (
                                <div className={styles["query-success"]} id="querySuccess">
                                    <i className="fas fa-check-circle" style={{fontSize: "1.5rem", marginBottom: "10px"}}></i>
                                    <h4>Query Sent Successfully!</h4>
                                    <p>Thank you for contacting us. We've received your query and will respond within 24 hours.</p>
                                </div>
                            )}
                            
                            {/* <!-- Query Form --> */}
                            <div className={styles.card}>
                                <div className={styles["query-form-container"]}>
                                    <div className={styles["query-form"]}>
                                        <div className={styles["query-form-header"]}>
                                            <h3>Send a message to BrillX Support</h3>
                                            <button type="button" className={styles["close-btn"]}>
                                                <svg className={styles["w-3"]} aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14">
                                                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"></path>
                                                </svg>
                                                <span className={styles["sr-only"]}>Close</span>
                                            </button>
                                        </div>
                                        
                                        <form className={styles["query-form-body"]} id="supportForm" onSubmit={handleSubmit}>
                                            <div className={styles["form-group"]}>
                                                <label htmlFor="queryType">Query Type</label>
                                                <select 
                                                    className={styles["form-select"]} 
                                                    id="queryType" 
                                                    value={formData.queryType}
                                                    onChange={handleInputChange}
                                                    required
                                                >
                                                    <option value="">Select a category</option>
                                                    <option value="technical">Technical Issue</option>
                                                    <option value="billing">Billing & Payment</option>
                                                    <option value="course">Course Content</option>
                                                    <option value="account">Account Management</option>
                                                    <option value="feedback">Feedback & Suggestions</option>
                                                    <option value="other">Other</option>
                                                </select>
                                            </div>
                                            
                                            <div className={styles["form-row"]}>
                                                <div className={styles["form-group"]}>
                                                    <label htmlFor="firstName">First Name</label>
                                                    <input 
                                                        type="text" 
                                                        className={styles["form-control"]} 
                                                        id="firstName"
                                                        value={formData.firstName}
                                                        onChange={handleInputChange}
                                                        required 
                                                    />
                                                </div>
                                                <div className={styles["form-group"]}>
                                                    <label htmlFor="lastName">Last Name</label>
                                                    <input 
                                                        type="text" 
                                                        className={styles["form-control"]} 
                                                        id="lastName"
                                                        value={formData.lastName}
                                                        onChange={handleInputChange}
                                                        required 
                                                    />
                                                </div>
                                            </div>
                                            
                                            <div className={styles["form-group"]}>
                                                <label htmlFor="email">Email Address</label>
                                                <input 
                                                    type="email" 
                                                    className={styles["form-control"]} 
                                                    id="email"
                                                    value={formData.email}
                                                    onChange={handleInputChange}
                                                    required 
                                                />
                                            </div>
                                            
                                            <div className={styles["form-group"]}>
                                                <label htmlFor="subject">Subject</label>
                                                <input 
                                                    type="text" 
                                                    className={styles["form-control"]} 
                                                    id="subject"
                                                    value={formData.subject}
                                                    onChange={handleInputChange}
                                                    required 
                                                />
                                            </div>
                                            
                                            <div className={styles["form-group"]}>
                                                <label htmlFor="message">Message</label>
                                                <div className={styles["textarea-container"]}>
                                                    <textarea 
                                                        name="message" 
                                                        id="message" 
                                                        className={styles["message-textarea"]} 
                                                        placeholder="Please describe your issue or question in detail..."
                                                        value={formData.message}
                                                        onChange={handleInputChange}
                                                        required
                                                    ></textarea>
                                                    
                                                    <div className={styles["textarea-actions"]}>
                                                        <div className={styles["textarea-actions-inner"]}>
                                                            <div className={styles["action-buttons-left"]}>
                                                                <button type="button" className={styles["action-button"]}>
                                                                    <label htmlFor="image" className={styles["cursor-pointer"]}>
                                                                        <svg className={styles["flex-shrink-0"]} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                                                                            <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z"></path>
                                                                        </svg>
                                                                        <input 
                                                                            name="image" 
                                                                            id="image" 
                                                                            type="file" 
                                                                            className={styles["file-input"]}
                                                                            accept="image/*"
                                                                            onChange={(e) => handleFileChange(e, 'image')}
                                                                        />
                                                                    </label>
                                                                </button>
                                                                
                                                                <button type="button" className={styles["action-button"]}>
                                                                    <label htmlFor="attachment" className={styles["cursor-pointer"]}>
                                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className={styles["size-6"]}>
                                                                            <path strokeLinecap="round" strokeLinejoin="round" d="m18.375 12.739-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3 3 0 1 1 19.5 7.372L8.552 18.32m.009-.01-.01.01m5.699-9.941-7.81 7.81a1.5 1.5 0 0 0 2.112 2.13"></path>
                                                                        </svg>
                                                                        <input 
                                                                            name="attachment" 
                                                                            id="attachment" 
                                                                            type="file" 
                                                                            className={styles["file-input"]}
                                                                            onChange={(e) => handleFileChange(e, 'attachment')}
                                                                        />
                                                                    </label>
                                                                </button>
                                                            </div>
                                                            
                                                            <div className={styles["action-buttons-right"]}>
                                                                <button type="submit" className={styles["submit-button"]}>
                                                                    <svg className={styles["flex-shrink-0"]} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                                                        <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z"></path>
                                                                    </svg>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className={styles["help-sidebar"]}>
                        {/* <!-- Quick Links --> */}
                        <div className={styles.section}>
                            <div className={styles["section-header"]}>
                                <h3><i className="fas fa-link"></i> Quick Links</h3>
                            </div>
                            <div className={styles["quick-links"]}>
                                <a href="#" className={styles["quick-link"]}>
                                    <div className={styles["quick-link-icon"]}>
                                        <i className="fas fa-book"></i>
                                    </div>
                                    <div className={styles["quick-link-content"]}>
                                        <h4>Knowledge Base</h4>
                                        <p>Browse our comprehensive documentation</p>
                                    </div>
                                </a>
                                <a href="#" className={styles["quick-link"]}>
                                    <div className={styles["quick-link-icon"]}>
                                        <i className="fas fa-video"></i>
                                    </div>
                                    <div className={styles["quick-link-content"]}>
                                        <h4>Video Tutorials</h4>
                                        <p>Watch step-by-step guides</p>
                                    </div>
                                </a>
                                <a href="#" className={styles["quick-link"]}>
                                    <div className={styles["quick-link-icon"]}>
                                        <i className="fas fa-download"></i>
                                    </div>
                                    <div className={styles["quick-link-content"]}>
                                        <h4>Download Resources</h4>
                                        <p>Get apps, templates, and tools</p>
                                    </div>
                                </a>
                                <a href="#" className={styles["quick-link"]}>
                                    <div className={styles["quick-link-icon"]}>
                                        <i className="fas fa-users"></i>
                                    </div>
                                    <div className={styles["quick-link-content"]}>
                                        <h4>Community Forum</h4>
                                        <p>Connect with other learners</p>
                                    </div>
                                </a>
                            </div>
                        </div>
                        
                        {/* <!-- Support Resources --> */}
                        <div className={styles.section}>
                            <div className={styles["section-header"]}>
                                <h3><i className="fas fa-headset"></i> Support Resources</h3>
                            </div>
                            <div className={styles["support-resources"]}>
                                <div className={styles["resource-item"]}>
                                    <div className={styles["resource-icon"]}>
                                        <i className="fas fa-phone"></i>
                                    </div>
                                    <div className={styles["resource-content"]}>
                                        <h4>Phone Support</h4>
                                        <p>+1 (800) 123-4567</p>
                                    </div>
                                </div>
                                <div className={styles["resource-item"]}>
                                    <div className={styles["resource-icon"]}>
                                        <i className="fas fa-envelope"></i>
                                    </div>
                                    <div className={styles["resource-content"]}>
                                        <h4>Email Support</h4>
                                        <p>support@brillx.com</p>
                                    </div>
                                </div>
                                <div className={styles["resource-item"]}>
                                    <div className={styles["resource-icon"]}>
                                        <i className="fas fa-clock"></i>
                                    </div>
                                    <div className={styles["resource-content"]}>
                                        <h4>Support Hours</h4>
                                        <p>Mon-Fri: 9AM-6PM EST</p>
                                    </div>
                                </div>
                                <div className={styles["resource-item"]}>
                                    <div className={styles["resource-icon"]}>
                                        <i className="fas fa-comments"></i>
                                    </div>
                                    <div className={styles["resource-content"]}>
                                        <h4>Live Chat</h4>
                                        <p>Available during business hours</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        {/* <!-- System Status --> */}
                        <div className={styles.section}>
                            <div className={styles["section-header"]}>
                                <h3><i className="fas fa-server"></i> System Status</h3>
                            </div>
                            <div className={styles["status-list"]}>
                                <div className={styles["status-item"]}>
                                    <div className={`${styles["status-indicator"]} ${styles.online}`}></div>
                                    <span>Learning Platform</span>
                                    <span className={styles["status-text"]}>Operational</span>
                                </div>
                                <div className={styles["status-item"]}>
                                    <div className={`${styles["status-indicator"]} ${styles.online}`}></div>
                                    <span>AI Mentor</span>
                                    <span className={styles["status-text"]}>Operational</span>
                                </div>
                                <div className={styles["status-item"]}>
                                    <div className={`${styles["status-indicator"]} ${styles.online}`}></div>
                                    <span>Community</span>
                                    <span className={styles["status-text"]}>Operational</span>
                                </div>
                                <div className={styles["status-item"]}>
                                    <div className={`${styles["status-indicator"]} ${styles.maintenance}`}></div>
                                    <span>Payment System</span>
                                    <span className={styles["status-text"]}>Maintenance</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

    </>
  );
}

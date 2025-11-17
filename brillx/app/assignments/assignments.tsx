"use client";

import { useState, useEffect } from 'react';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import img from 'next/image';
import styles from "./assignments.module.css";
import FilterButtons from '@/components/FilterButton';

export default function AssignmentssPage() {

  const showAssignmentDetail = (s: string) => {
    // alert("Button clicked!");
  };

  const viewSubmittedFile = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    // alert("Button clicked!");
  };

  const deleteAllFiles = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    // alert("Button clicked!");
  };

  const submitAssignment = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    // alert("Button clicked!");
  };

  const showPage = (s: string) => {
    // alert("Button clicked!");
  };


  return (
    <>
      <div className="main-content" id="mainContent">
        {/* <!-- Assignments Page --> */}
        <div className={`${styles["page"]} ${styles["active"]}`} id="assignments">
            <div className={styles["page-header"]}>
                <h2>Assignments</h2>
                <p>Manage and submit your course assignments</p>
            </div>
            
            {/* <!-- Status Tabs --> */}


            <FilterButtons
              filters={['Ongoing', 'Completed', 'Submitted Files']}
              onFilterChange={(filter) => console.log('Selected:', filter)}
              defaultActiveIndex={0}
              styles={{
                filterButtons: styles['filter-buttons'],
                filterBtn: styles['filter-btn'],
                active: styles['active']
              }}
            />
            
            {/* <!-- Assignments Grid --> */}
            <div className={styles["assignments-grid"]} id="assignments-grid">
                {/* <!-- Ongoing Assignment --> */}
                <div className={`${styles["assignment-card"]} ${styles["ongoing"]}`} data-status="ongoing" id="ongoing-assignment">
                    <div className={styles["assignment-header"]}>
                        <div>
                            <h3 className={styles["assignment-title"]}>HTML Structure Basics</h3>
                            <p className={styles["assignment-course"]}>Web Development Fundamentals</p>
                        </div>
                        <span className={`${styles["assignment-status"]} ${styles["status-ongoing"]}`}>Ongoing</span>
                    </div>
                    <p className={styles["assignment-description"]}>
                        Create a simple HTML page with proper structure including DOCTYPE, html, head, and body tags. Add a heading, paragraph, and an image to your page.
                    </p>
                    <div className={styles["assignment-meta"]}>
                        <div className={styles["assignment-due"]}>
                            <i className="far fa-clock"></i>
                            <span>Due: Oct 25, 2023</span>
                        </div>
                        <div className={styles["assignment-points"]}>100 points</div>
                    </div>
                    <div className={styles["assignment-actions"]}>
                        <button className={styles["btn"]} onClick={() => showAssignmentDetail('html-structure')}>
                            <i className="fas fa-arrow-right"></i>
                            Continue
                        </button>
                    </div>
                </div>
                
                {/* <!-- Completed Assignment (will be shown after submission) --> */}
                <div className={`${styles["assignment-card"]} ${styles["completed"]}`} data-status="completed" id="completed-assignment" style={{display: "none"}}>
                    <div className={styles["assignment-header"]}>
                        <div>
                            <h3 className={styles["assignment-title"]}>HTML Structure Basics</h3>
                            <p className={styles["assignment-course"]}>Web Development Fundamentals</p>
                        </div>
                        <span className={`${styles["assignment-status"]} ${styles["status-completed"]}`}>Completed</span>
                    </div>
                    <p className={styles["assignment-description"]}>
                        Create a simple HTML page with proper structure including DOCTYPE, html, head, and body tags. Add a heading, paragraph, and an image to your page.
                    </p>
                    <div className={styles["assignment-meta"]}>
                        <div className={styles["assignment-due"]}>
                            <i className="far fa-check-circle"></i>
                            <span id="submission-date">Submitted: </span>
                        </div>
                        <div className={styles["assignment-points"]}>100 points</div>
                    </div>
                    <div className={styles["assignment-actions"]}>
                        <button className={`${styles["btn"]} ${styles["btn-success"]}`} onClick={viewSubmittedFile}>
                            <i className="fas fa-eye"></i>
                            View Submission
                        </button>
                    </div>
                </div>
            </div>
            
            {/* <!-- File Manager Section --> */}
            <div className={styles["file-manager"]} id="file-manager" style={{display: "none"}}>
                <h3>Submitted Files</h3>
                <div className={styles["file-list"]} id="file-list">
                    {/* <!-- Files will be listed here --> */}
                </div>
                <button className={`${styles["btn"]} ${styles["btn-danger"]}`} onClick={deleteAllFiles}>
                    <i className="fas fa-trash"></i>
                    Delete All Files
                </button>
            </div>
        </div>
        
        {/* <!-- Assignment Detail Page --> */}
        <div className={styles["page"]} id="assignment-detail">
            <div className={styles["assignment-detail"]}>
                <div className={styles["page-header"]}>
                    <h2 id="detail-title">HTML Structure Basics</h2>
                    <p id="detail-course">Web Development Fundamentals</p>
                </div>
                
                <div className={styles["assignment-info"]}>
                    <div className={styles["info-card"]}>
                        <h3>Assignment Details</h3>
                        <div className={styles["info-item"]}>
                            <span className={styles["info-label"]}>Status:</span>
                            <span className={`${styles["info-value"]} ${styles["status-ongoing"]}`} id="detail-status">Ongoing</span>
                        </div>
                        <div className={styles["info-item"]}>
                            <span className={styles["info-label"]}>Due Date:</span>
                            <span className={styles["info-value"]}>October 25, 2023</span>
                        </div>
                        <div className={styles["info-item"]}>
                            <span className={styles["info-label"]}>Points:</span>
                            <span className={styles["info-value"]}>100</span>
                        </div>
                        <div className={styles["info-item"]}>
                            <span className={styles["info-label"]}>Time Estimate:</span>
                            <span className={styles["info-value"]}>2-3 hours</span>
                        </div>
                    </div>
                    
                    <div className={styles["info-card"]}>
                        <h3>Submission Details</h3>
                        <div className={styles["info-item"]}>
                            <span className={styles["info-label"]}>Attempts:</span>
                            <span className={styles["info-value"]}>Single submission</span>
                        </div>
                        <div className={styles["info-item"]}>
                            <span className={styles["info-label"]}>Grading:</span>
                            <span className={styles["info-value"]}>Manual</span>
                        </div>
                        <div className={styles["info-item"]}>
                            <span className={styles["info-label"]}>File Types:</span>
                            <span className={styles["info-value"]}>.html, .txt</span>
                        </div>
                        <div className={styles["info-item"]}>
                            <span className={styles["info-label"]}>Max Size:</span>
                            <span className={styles["info-value"]}>10MB</span>
                        </div>
                    </div>
                </div>
                
                <div className={styles["instructions"]}>
                    <h3>Instructions</h3>
                    <ul>
                        <li>Create a simple HTML page with proper structure including DOCTYPE, html, head, and body tags</li>
                        <li>Add a heading, paragraph, and an image to your page</li>
                        <li>Ensure all tags are properly closed and nested</li>
                        <li>Include appropriate meta tags in the head section</li>
                        <li>Validate your HTML using the W3C validator</li>
                        <li>You can either write the HTML code directly or upload an HTML file</li>
                        <li>Click "Submit Assignment" when you're finished</li>
                    </ul>
                </div>
                
                <div className={styles["submission-section"]}>
                    <h3>Submit Your Assignment</h3>
                    
                    <div className={styles["form-group"]}>
                        <label htmlFor="html-code">HTML Code:</label>
                        <textarea id="html-code" placeholder="Write your HTML code here..."></textarea>
                    </div>
                    
                    <div className={styles["file-upload"]}>
                        <p>Or upload your HTML file</p>
                        <input type="file" id="html-file" className={styles["file-input"]} accept=".html,.htm" />
                        <label htmlFor="html-file" className={styles["file-label"]}>
                            <i className="fas fa-cloud-upload-alt"></i>
                            Choose File
                        </label>
                        <span id="file-name">No file chosen</span>
                    </div>
                    
                    <button className={styles["btn"]} id="submit-btn" onClick={submitAssignment}>
                        <i className="fas fa-paper-plane"></i>
                        Submit Assignment
                    </button>
                    <button className={`${styles["btn"]} ${styles["btn-outline"]}`} onClick={() => showPage('assignments')}>
                        <i className="fas fa-arrow-left"></i>
                        Back to Assignments
                    </button>
                    
                    <div id="submission-feedback" className={styles["submission-feedback"]}></div>
                </div>
            </div>
        </div>
    </div>

    </>
  );
}

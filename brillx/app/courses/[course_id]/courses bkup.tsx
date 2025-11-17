"use client";

import { useState, useEffect } from 'react';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import img from 'next/image';
import DashNav from "@/components/DashNav";
import styles from "./courses_view.module.css";
import FilterButtons from '@/components/FilterButton';
import Link from 'next/link';
import { Accordion } from 'react-bootstrap';

export default function CourseViewPage() {

  useEffect(()=>
  {
    const mainContent = document.getElementById('mainContent');


    // Menu redirect functionality
    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            const redirectUrl = item.getAttribute('data-redirect');
            if (redirectUrl) {
                window.location.href = redirectUrl;
            }
        });
    });

    // Video functionality
    const video = document.getElementById('courseVideo');
    const currentVideoTitle = document.getElementById('currentVideoTitle');
    const startLearningBtn = document.getElementById('startLearningBtn');
    
    // Video navigation
    const videoItems = document.querySelectorAll('.module-sub-item');
    videoItems.forEach(item => {
        item.addEventListener('click', function() {
            // Remove active class from all items
            videoItems.forEach(i => i.classList.remove('active'));
            
            // Add active class to clicked item
            this.classList.add('active');
            
            // Get video data
            const videoSrc = this.getAttribute('data-video');
            const videoTitle = this.getAttribute('data-title');
            
            // Update video source and title
            if (videoSrc) {
                video.src = videoSrc;
                video.load();
                currentVideoTitle.textContent = videoTitle;
                
                // Auto-play the video
                video.play().catch(e => {
                    console.log('Auto-play prevented:', e);
                });
            }
        });
    });

    // Start Learning button functionality
    startLearningBtn?.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Scroll to video section
        document.querySelector('.course-video-section')?.scrollIntoView({
            behavior: 'smooth'
        });
        
        // Auto-play the first video
        if (videoItems.length > 0) {
            videoItems[0].click();
        }
    });

    // Auto-play first video when page loads
    document.addEventListener('DOMContentLoaded', function() {
        if (videoItems.length > 0) {
            videoItems[0].click();
        }
    });

  }, []);


  return (
    <>
      <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" />


<div className={styles["main-container"]} id="mainContent">
  <div className={styles["staticpage-course-landing-wrapper"]}>
    {/* Header Section */}
    <div className={styles["course-landing-header-wrapper"]}>
      <div className={`${styles["course-landing-header"]} container`}>
        <div className={`row align-items-center ${styles["course_head_item"]}`}>
          <div className="col-12 col-lg-8">
            <div className={styles["header-course-summary"]}>
              {/* Badges */}
              <div className={`${styles["course-badges"]} mb-3`}>
                <span className="badge bg-warning text-dark fw-semibold me-2 mb-2 px-3 py-2">
                  <i className="fas fa-fire me-1"></i>BESTSELLER
                </span>
                <span className="badge bg-info text-white fw-semibold me-2 mb-2 px-3 py-2">
                  <i className="fas fa-clock me-1"></i>UPDATED RECENTLY
                </span>
              </div>
              
              {/* Course Title */}
              <h1 className={`${styles["course-title"]} mb-3`}>
                Full Stack Web Development
              </h1>
              
              {/* Course Introduction */}
              <p className={`${styles["course-intro"]} mb-4`}>
                Master modern web development with HTML, CSS, JavaScript, React, Node.js and build real-world projects that accelerate your career.
              </p>
              
              {/* Educator Info */}
              <div className={`${styles["educator-info"]} mb-3 d-flex align-items-center`}>
                <div className={styles["educator-avatar"]}>
                  <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center" 
                       style={{width: '48px', height: '48px'}}>
                    <i className="fas fa-user-tie text-white fs-5"></i>
                  </div>
                </div>
                <div className="ms-3">
                  <div className={styles["educator-label"]}>Created by</div>
                  <div className={styles["educator-name"]}>BrillX Educator</div>
                </div>
              </div>
              
              {/* Meta Information */}
              <div className={`${styles["header-meta"]} mb-3`}>
                <div className="d-flex flex-wrap align-items-center gap-3">
                  <span className={styles["meta-item"]}>
                    <i className="fas fa-signal me-2"></i>
                    <span className="fw-semibold">Intermediate</span>
                  </span>
                  <span className={styles["meta-divider"]}>•</span>
                  <span className={styles["meta-item"]}>
                    <i className="fas fa-book-open me-2"></i>
                    <span className="fw-semibold">25+ Modules</span>
                  </span>
                  <span className={styles["meta-divider"]}>•</span>
                  <span className={styles["meta-item"]}>
                    <i className="fas fa-users me-2"></i>
                    <span className="fw-semibold">5,000+ Students</span>
                  </span>
                </div>
              </div>
              
              {/* Ratings */}
              <div className={`${styles["header-ratings"]} d-flex align-items-center`}>
                <span className={`${styles["rating-score"]} me-2 fw-bold`}>4.8</span>
                <div className={styles["rating-stars"]}>
                  <i className="fas fa-star"></i>
                  <i className="fas fa-star"></i>
                  <i className="fas fa-star"></i>
                  <i className="fas fa-star"></i>
                  <i className="fas fa-star-half-alt"></i>
                </div>
                <span className={styles["rating-count"]}>
                  (<a href="#course-reviews-section" className={styles["reviews-link"]}>4,832 ratings</a>)
                </span>
              </div>
            </div>
          </div>
          
          {/* Sidebar */}
          <div className="col-12 col-lg-4 mt-4 mt-lg-0">
            <div className={`${styles["course-landing-sidebar"]} card border-0 shadow-lg`}>
              <div className={styles["course-thumb-holder"]}>
                <img 
                  className="card-img-top" 
                  src="/images/web-dev.jpg" 
                  alt="Full Stack Web Development Course" 
                />
                <div className={styles["video-badge"]}>
                  <i className="fas fa-play-circle me-2"></i>
                  Preview this course
                </div>
              </div>
              <div className="card-body p-4">
                <div className="text-center">
                  <a 
                    className={`${styles["cta-button"]} btn btn-primary btn-lg w-100 mb-3 shadow-sm`}
                    href="#" 
                    id="startLearningBtn"
                  >
                    <i className="fas fa-rocket me-2"></i>
                    Start Learning Now
                  </a>
                  <p className="text-muted mb-0 small">
                    <i className="fas fa-check-circle text-success me-1"></i>
                    30-day money-back guarantee
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Body Section */}
    <div className={styles["course-landing-body-wrapper"]}>
      <div className={`${styles["course-landing-body-inner"]} container`}>
        <div className="row">
          <div className="col-12 col-lg-8">
            
            {/* Video Player Section */}
            <div className={`${styles["course-video-section"]} card border-0 shadow-sm mb-4`}>
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 className={`${styles["section-heading"]} mb-0`}>
                    <i className="fas fa-play-circle text-primary me-2"></i>
                    Course Content
                  </h2>
                  <span className="badge bg-light text-dark border">
                    <i className="fas fa-video me-1"></i>HD Quality
                  </span>
                </div>
                
                <div className={`${styles["video-player-container"]} ratio ratio-16x9 mb-3`}>
                  <video id="courseVideo" controls className={styles["course-video"]}>
                    <source src="videos/fullstack-course-intro.mp4" type="video/mp4" />
                    <source src="videos/fullstack-course-intro.webm" type="video/webm" />
                    Your browser does not support the video tag.
                  </video>
                </div>
                
                <div className={styles["video-info"]}>
                  <div className="d-flex align-items-start">
                    <div className="flex-grow-1">
                      <h5 className={`${styles["video-title"]} mb-1`}>
                        <span className="text-muted fw-normal">Currently Playing:</span>
                        <br />
                        <span id="currentVideoTitle" className="text-dark">
                          Introduction to Full-Stack Development
                        </span>
                      </h5>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Course Modules */}
            <div className={`${styles["modules-section"]} card border-0 shadow-sm mb-4`}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h3 className={`${styles["section-heading"]} mb-0`}>
                  <i className="fas fa-list-ul text-primary me-2"></i>
                  Course Curriculum
                </h3>
                <span className="badge bg-primary">
                  2 Modules • 6 Lessons
                </span>
              </div>
              
              <div className="accordion" id="moduleAccordion">
                
                {/* Module 1 */}
                <div className={`${styles["accordion-item"]} accordion-item border rounded mb-3`}>
                  <h2 className="accordion-header" id="headingOne">
                    <button 
                      className={`${styles["accordion-button"]} accordion-button`}
                      type="button" 
                      data-bs-toggle="collapse" 
                      data-bs-target="#collapseOne" 
                      aria-expanded="true" 
                      aria-controls="collapseOne"
                    >
                      <div className="d-flex align-items-center w-100">
                        <i className="fas fa-book me-3 text-primary fs-5"></i>
                        <div className="flex-grow-1">
                          <div className="fw-bold">Module 1 - Web Development Fundamentals</div>
                          <small className="text-muted">4 lessons • 205 min</small>
                        </div>
                      </div>
                    </button>
                  </h2>
                  <div 
                    id="collapseOne" 
                    className="accordion-collapse collapse show" 
                    aria-labelledby="headingOne" 
                    data-bs-parent="#moduleAccordion"
                  >
                    <div className="accordion-body p-0">
                      <div className="list-group list-group-flush">
                        
                        <button 
                          type="button"
                          className={`${styles["lesson-item"]} list-group-item list-group-item-action active border-0`}
                          data-video="videos/module1-intro.mp4" 
                          data-title="Course Introduction & Setup"
                        >
                          <div className="d-flex justify-content-between align-items-center py-2">
                            <div className="d-flex align-items-center">
                              <div className={styles["lesson-icon"]}>
                                <i className="fas fa-play-circle text-primary fs-5"></i>
                              </div>
                              <div className="ms-3">
                                <div className="fw-semibold">1.1 Course Introduction & Setup</div>
                                <small className="text-muted">
                                  <i className="fas fa-video me-1"></i>Video lesson
                                </small>
                              </div>
                            </div>
                            <span className="badge bg-light text-dark border">25 min</span>
                          </div>
                        </button>
                        
                        <button 
                          type="button"
                          className={`${styles["lesson-item"]} list-group-item list-group-item-action border-0`}
                          data-video="videos/module1-html5.mp4" 
                          data-title="HTML5 Semantic Structure"
                        >
                          <div className="d-flex justify-content-between align-items-center py-2">
                            <div className="d-flex align-items-center">
                              <div className={styles["lesson-icon"]}>
                                <i className="fas fa-play-circle text-primary fs-5"></i>
                              </div>
                              <div className="ms-3">
                                <div className="fw-semibold">1.2 HTML5 Semantic Structure</div>
                                <small className="text-muted">
                                  <i className="fas fa-video me-1"></i>Video lesson
                                </small>
                              </div>
                            </div>
                            <span className="badge bg-light text-dark border">45 min</span>
                          </div>
                        </button>
                        
                        <button 
                          type="button"
                          className={`${styles["lesson-item"]} list-group-item list-group-item-action border-0`}
                          data-video="videos/module1-css3.mp4" 
                          data-title="CSS3 & Modern Layouts"
                        >
                          <div className="d-flex justify-content-between align-items-center py-2">
                            <div className="d-flex align-items-center">
                              <div className={styles["lesson-icon"]}>
                                <i className="fas fa-play-circle text-primary fs-5"></i>
                              </div>
                              <div className="ms-3">
                                <div className="fw-semibold">1.3 CSS3 & Modern Layouts</div>
                                <small className="text-muted">
                                  <i className="fas fa-video me-1"></i>Video lesson
                                </small>
                              </div>
                            </div>
                            <span className="badge bg-light text-dark border">60 min</span>
                          </div>
                        </button>
                        
                        <button 
                          type="button"
                          className={`${styles["lesson-item"]} list-group-item list-group-item-action border-0`}
                          data-video="videos/module1-js.mp4" 
                          data-title="JavaScript Fundamentals"
                        >
                          <div className="d-flex justify-content-between align-items-center py-2">
                            <div className="d-flex align-items-center">
                              <div className={styles["lesson-icon"]}>
                                <i className="fas fa-play-circle text-primary fs-5"></i>
                              </div>
                              <div className="ms-3">
                                <div className="fw-semibold">1.4 JavaScript Fundamentals</div>
                                <small className="text-muted">
                                  <i className="fas fa-video me-1"></i>Video lesson
                                </small>
                              </div>
                            </div>
                            <span className="badge bg-light text-dark border">75 min</span>
                          </div>
                        </button>
                        
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Module 2 */}
                <div className={`${styles["accordion-item"]} accordion-item border rounded mb-3`}>
                  <h2 className="accordion-header" id="headingTwo">
                    <button 
                      className={`${styles["accordion-button"]} accordion-button collapsed`}
                      type="button" 
                      data-bs-toggle="collapse" 
                      data-bs-target="#collapseTwo" 
                      aria-expanded="false" 
                      aria-controls="collapseTwo"
                    >
                      <div className="d-flex align-items-center w-100">
                        <i className="fab fa-react me-3 text-primary fs-5"></i>
                        <div className="flex-grow-1">
                          <div className="fw-bold">Module 2 - Frontend Development with React</div>
                          <small className="text-muted">2 lessons • 115 min</small>
                        </div>
                      </div>
                    </button>
                  </h2>
                  <div 
                    id="collapseTwo" 
                    className="accordion-collapse collapse" 
                    aria-labelledby="headingTwo" 
                    data-bs-parent="#moduleAccordion"
                  >
                    <div className="accordion-body p-0">
                      <div className="list-group list-group-flush">
                        
                        <button 
                          type="button"
                          className={`${styles["lesson-item"]} list-group-item list-group-item-action border-0`}
                          data-video="videos/module2-react-intro.mp4" 
                          data-title="Introduction to React & JSX"
                        >
                          <div className="d-flex justify-content-between align-items-center py-2">
                            <div className="d-flex align-items-center">
                              <div className={styles["lesson-icon"]}>
                                <i className="fas fa-play-circle text-primary fs-5"></i>
                              </div>
                              <div className="ms-3">
                                <div className="fw-semibold">2.1 Introduction to React & JSX</div>
                                <small className="text-muted">
                                  <i className="fas fa-video me-1"></i>Video lesson
                                </small>
                              </div>
                            </div>
                            <span className="badge bg-light text-dark border">50 min</span>
                          </div>
                        </button>
                        
                        <button 
                          type="button"
                          className={`${styles["lesson-item"]} list-group-item list-group-item-action border-0`}
                          data-video="videos/module2-components.mp4" 
                          data-title="Components, Props, and State"
                        >
                          <div className="d-flex justify-content-between align-items-center py-2">
                            <div className="d-flex align-items-center">
                              <div className={styles["lesson-icon"]}>
                                <i className="fas fa-play-circle text-primary fs-5"></i>
                              </div>
                              <div className="ms-3">
                                <div className="fw-semibold">2.2 Components, Props, and State</div>
                                <small className="text-muted">
                                  <i className="fas fa-video me-1"></i>Video lesson
                                </small>
                              </div>
                            </div>
                            <span className="badge bg-light text-dark border">65 min</span>
                          </div>
                        </button>
                        
                      </div>
                    </div>
                  </div>
                </div>
                
              </div>
            </div>
          </div>

            {/* What You'll Learn Section */}
            <div className={`${styles["learning-section"]} card border-0 shadow-sm mb-4`}>
              <div className="card-body p-4">
                <h3 className={`${styles["section-heading"]} mb-4`}>
                  <i className="fas fa-graduation-cap text-primary me-2"></i>
                  What You'll Learn
                </h3>
                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <div className={styles["learning-item"]}>
                      <i className="fas fa-check-circle text-success me-3"></i>
                      <span>Build complete web applications from scratch</span>
                    </div>
                    <div className={styles["learning-item"]}>
                      <i className="fas fa-check-circle text-success me-3"></i>
                      <span>Master HTML5, CSS3, and modern JavaScript (ES6+)</span>
                    </div>
                    <div className={styles["learning-item"]}>
                      <i className="fas fa-check-circle text-success me-3"></i>
                      <span>Develop responsive frontends with React.js</span>
                    </div>
                  </div>
                  <div className="col-12 col-md-6">
                    <div className={styles["learning-item"]}>
                      <i className="fas fa-check-circle text-success me-3"></i>
                      <span>Create robust backends with Node.js and Express</span>
                    </div>
                    <div className={styles["learning-item"]}>
                      <i className="fas fa-check-circle text-success me-3"></i>
                      <span>Work with databases (MongoDB and SQL)</span>
                    </div>
                    <div className={styles["learning-item"]}>
                      <i className="fas fa-check-circle text-success me-3"></i>
                      <span>Deploy applications to cloud platforms</span>
                    </div>
                  </div>
                </div>
              </div>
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

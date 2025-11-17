"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { useAuth } from "@clerk/nextjs";
import Script from 'next/script';
import DashNav from "@/components/DashNav";
import styles from "./courses_view.module.css";

// Updated interfaces to match your actual database schema
interface Section {
  id: number;
  moduleId: number;
  title: string;
  writtenContent: string;
  hasVideo: boolean;
  hasPresentation: boolean;
}

interface Module {
  id: number;
  title: string;
  sections: Section[];
}

interface Course {
  _id: string;
  course_id: string;
  course_title: string;
  course_description: string;
  course_category: string;
  course_level: string;
  course_type: string;
  completion_time: string;
  status: string;
  user_id: string;
  learning_objectives: string[];
  prerequisites: string[];
  target_audience: string[];
  file_mappings: {
    [key: string]: string;
  };
  modules: Module[];
  created_at: string;
  updated_at: string;
}

export default function CourseViewPage() {
  const params = useParams();
  const { getToken } = useAuth();
  const course_id = params.course_id as string;
  
  const [courseData, setCourseData] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentVideo, setCurrentVideo] = useState({
    src: '',
    title: 'Select a lesson to start',
    writtenContent: '',
    doc: '',
  });
  const [activeModule, setActiveModule] = useState<string | null>(null);

  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        const token = await getToken();
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/courses/${course_id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
        
        const data = await response.json();
        
        if (data.success) {
          setCourseData(data.course);
          
          // Set first module as active
          if (data.course.modules?.length > 0) {
            setActiveModule(`collapse0`);
            
            // Auto-select first video if available
            if (data.course.modules[0].sections?.length > 0) {
              const firstModule = data.course.modules[0];
              const firstSection = firstModule.sections[0];
              
              // Use the actual property names from your database
              const fileKey = `video_${firstModule.id}_${firstSection.id}`;
              const videoPath = data.course.file_mappings[fileKey];

              const docfileKey = `presentation_${firstModule.id}_${firstSection.id}`;
              const docPath = data.course.file_mappings[docfileKey];
              
              if (videoPath) {
                setCurrentVideo({
                  src: `${process.env.NEXT_PUBLIC_API_BASE}/${videoPath.replace(/\\/g, '/')}`,
                  title: firstSection.title,
                  writtenContent: firstSection.writtenContent,
                  doc: `${process.env.NEXT_PUBLIC_API_BASE}/${docPath.replace(/\\/g, '/')}`,
                });
              }
            }
          }
        }
      } catch (error) {
        console.error('Error fetching course:', error);
      } finally {
        setLoading(false);
      }
    };

    if (course_id) {
      fetchCourseData();
    }
  }, [course_id, getToken]);

  const handleVideoSelect = (moduleId: number, sectionId: number, title: string, writtenContent: string) => {
    if (!courseData) return;
    
    const fileKey = `video_${moduleId}_${sectionId}`;
    const videoPath = courseData.file_mappings[fileKey];

    const docfileKey = `presentation_${moduleId}_${sectionId}`;
    const docPath = courseData.file_mappings[docfileKey];
    
    if (videoPath) {
      setCurrentVideo({
        src: `${process.env.NEXT_PUBLIC_API_BASE}/${videoPath.replace(/\\/g, '/')}`,
        title: title,
        writtenContent: writtenContent,
        doc: `${process.env.NEXT_PUBLIC_API_BASE}/${docPath.replace(/\\/g, '/')}`,
      });
    } else {
      console.error(`Video not found for key: ${fileKey}`);
    }
  };

  const handleStartLearning = () => {
    const videoSection = document.querySelector('.course-video-section');
    if (videoSection) {
      videoSection.scrollIntoView({
        behavior: 'smooth'
      });
    }
  };

  const toggleModule = (moduleId: string) => {
    setActiveModule(activeModule === moduleId ? null : moduleId);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (!courseData) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger">Course not found</div>
      </div>
    );
  }

  return (
    <>
      <link 
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" 
        rel="stylesheet"
      />
      <Script 
        src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"
        strategy="lazyOnload"
      />

      <div className={styles["main-container"]} id="mainContent">
        <div className={styles["staticpage-course-landing-wrapper"]}>
          {/* Header Section */}
          <div className={styles["course-landing-header-wrapper"]}>
            <div className={`${styles["course-landing-header"]} container`}>
              <div className={`row align-items-center ${styles["course_head_item"]}`}>
                <div className="col-12 col-lg-8">
                  <div className={styles["header-course-summary"]}>
                    <div className={`${styles["course-badges"]} mb-3`}>
                      <span className={`badge ${courseData.status === 'approved' ? 'bg-success' : 'bg-warning'} text-white fw-semibold me-2 mb-2 px-3 py-2`}>
                        <i className="fas fa-fire me-1"></i>
                        {courseData.status.toUpperCase().replace('_', ' ')}
                      </span>
                      <span className="badge bg-info text-white fw-semibold me-2 mb-2 px-3 py-2">
                        <i className="fas fa-clock me-1"></i>UPDATED RECENTLY
                      </span>
                    </div>
                    
                    <h1 className={`${styles["course-title"]} mb-3`}>
                      {courseData.course_title}
                    </h1>
                    
                    <p className={`${styles["course-intro"]} mb-4`}>
                      {courseData.course_description}
                    </p>
                    
                    <div className={`${styles["educator-info"]} mb-3 d-flex align-items-center`}>
                      <div className={styles["educator-avatar"]}>
                        <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center" 
                             style={{width: '48px', height: '48px'}}>
                          <i className="fas fa-user-tie text-white fs-5"></i>
                        </div>
                      </div>
                      <div className="ms-3">
                        <div className={styles["educator-label"]}>Created by</div>
                        <div className={styles["educator-name"]}>{courseData.user_id}</div>
                      </div>
                    </div>
                    
                    <div className={`${styles["header-meta"]} mb-3`}>
                      <div className="d-flex flex-wrap align-items-center gap-3">
                        <span className={styles["meta-item"]}>
                          <i className="fas fa-signal me-2"></i>
                          <span className="fw-semibold">{courseData.course_level}</span>
                        </span>
                        <span className={styles["meta-divider"]}>•</span>
                        <span className={styles["meta-item"]}>
                          <i className="fas fa-book-open me-2"></i>
                          <span className="fw-semibold">{courseData.modules?.length || 0} Modules</span>
                        </span>
                        <span className={styles["meta-divider"]}>•</span>
                        <span className={styles["meta-item"]}>
                          <i className="fas fa-video me-2"></i>
                          <span className="fw-semibold">{courseData.course_type}</span>
                        </span>
                      </div>
                    </div>
                    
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
                        (<a href="#course-reviews-section" className={styles["reviews-link"]}>New Course</a>)
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="col-12 col-lg-4 mt-4 mt-lg-0">
                  <div className={`${styles["course-landing-sidebar"]} card border-0 shadow-lg`}>
                    <div className={styles["course-thumb-holder"]}>
                      <img 
                        className="card-img-top" 
                        src={`/images/${courseData.course_category}.jpg`}
                        alt={courseData.course_title}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/images/default-course.jpg';
                        }}
                      />
                      <div className={styles["video-badge"]}>
                        <i className="fas fa-play-circle me-2"></i>
                        Preview this course
                      </div>
                    </div>
                    <div className="card-body p-4">
                      <div className="text-center">
                        <button 
                          className={`${styles["cta-button"]} btn btn-primary btn-lg w-100 mb-3 shadow-sm`}
                          onClick={handleStartLearning}
                        >
                          <i className="fas fa-rocket me-2"></i>
                          Start Learning Now
                        </button>
                        <p className="text-muted mb-0 small">
                          <i className="fas fa-check-circle text-success me-1"></i>
                          Complete in {courseData.completion_time}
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
                  <div className={`${styles["course-video-section"]} card border-0 shadow-sm mb-4 course-video-section`}>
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
                        {currentVideo.src ? (
                          <video key={currentVideo.src} controls className={styles["course-video"]} autoPlay>
                            <source src={currentVideo.src} type="video/mp4" />
                            Your browser does not support the video tag.
                          </video>
                        ) : (
                          <div className="d-flex align-items-center justify-content-center bg-light">
                            <p className="text-muted">Select a lesson to start watching</p>
                          </div>
                        )}
                      </div>
                      
                      <div className={styles["video-info"]}>
                        <div className="d-flex align-items-start">
                          <div className="flex-grow-1">
                            <h5 className={`${styles["video-title"]} mb-1`}>
                              <span className="text-muted fw-normal">Currently Playing:</span>
                              <br />
                              <span id="currentVideoTitle" className="text-dark">
                                {currentVideo.title}
                              </span>
                            </h5>

                            <h5 className={`${styles["video-title"]} mb-1`}>
                              <span className="text-muted fw-normal">Content:</span>
                              <br />
                              <span id="currentVideoTitle" className="text-dark">
                                {currentVideo.writtenContent}
                              </span>
                            </h5>


                            <h5 className={`${styles["video-title"]} mb-1`}>
                              <span className="text-muted fw-normal">Available Data:</span>
                              <br />
                              <span id="currentVideoTitle" className="text-dark">
                                <a href={currentVideo.doc}>
                                  Download Related Doc
                                </a>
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
                          {courseData.modules?.length || 0} Modules • {
                            courseData.modules?.reduce((acc, module) => acc + (module.sections?.length || 0), 0) || 0
                          } Lessons
                        </span>
                      </div>
                      
                      <div className="accordion" id="moduleAccordion">
                        {courseData.modules && courseData.modules.length > 0 ? (
                          courseData.modules.map((module, moduleIndex) => {
                            const collapseId = `collapse${moduleIndex}`;
                            const isOpen = activeModule === collapseId;
                            
                            return (
                              <div 
                                key={`module-${courseData.course_id}-${module.id}-${moduleIndex}`} 
                                className={`${styles["accordion-item"]} accordion-item border rounded mb-3`}
                              >
                                <h2 className="accordion-header" id={`heading${moduleIndex}`}>
                                  <button 
                                    className={`${styles["accordion-button"]} accordion-button ${!isOpen ? 'collapsed' : ''}`}
                                    type="button" 
                                    onClick={() => toggleModule(collapseId)}
                                    aria-expanded={isOpen}
                                    aria-controls={collapseId}
                                  >
                                    <div className="d-flex align-items-center w-100">
                                      <i className="fas fa-book me-3 text-primary fs-5"></i>
                                      <div className="flex-grow-1">
                                        <div className="fw-bold">{module.title}</div>
                                        <small className="text-muted">{module.sections?.length || 0} lessons</small>
                                      </div>
                                    </div>
                                  </button>
                                </h2>
                                <div 
                                  id={collapseId}
                                  className={`accordion-collapse collapse ${isOpen ? 'show' : ''}`}
                                  aria-labelledby={`heading${moduleIndex}`}
                                >
                                  <div className="accordion-body p-0">
                                    <div className="list-group list-group-flush">
                                      {module.sections && module.sections.length > 0 ? (
                                        module.sections.map((section, sectionIndex) => (
                                          <button 
                                            key={`section-${courseData.course_id}-${module.id}-${section.id}-${sectionIndex}`}
                                            type="button"
                                            className={`${styles["lesson-item"]} list-group-item list-group-item-action border-0`}
                                            onClick={() => handleVideoSelect(module.id, section.id, section.title, section.writtenContent)}
                                            disabled={!section.hasVideo}
                                          >
                                            <div className="d-flex justify-content-between align-items-center py-2">
                                              <div className="d-flex align-items-center">
                                                <div className={styles["lesson-icon"]}>
                                                  {section.hasVideo ? (
                                                    <i className="fas fa-play-circle text-primary fs-5"></i>
                                                  ) : (
                                                    <i className="fas fa-file-alt text-secondary fs-5"></i>
                                                  )}
                                                </div>
                                                <div className="ms-3">
                                                  <div className="fw-semibold">{section.title}</div>
                                                  <small className="text-muted">
                                                    <i className={`fas ${section.hasVideo ? 'fa-video' : 'fa-file-alt'} me-1`}></i>
                                                    {section.hasVideo ? 'Video lesson' : 'Written content'}
                                                    {section.hasPresentation && ' • Presentation available'}
                                                  </small>
                                                </div>
                                              </div>
                                            </div>
                                          </button>
                                        ))
                                      ) : (
                                        <div className="p-3 text-muted text-center">No sections available</div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="alert alert-info">No modules available for this course</div>
                        )}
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
                        {courseData.learning_objectives?.map((objective, index) => (
                          <div key={`objective-${index}-${objective.substring(0, 20)}`} className="col-12 col-md-6">
                            <div className={styles["learning-item"]}>
                              <i className="fas fa-check-circle text-success me-3"></i>
                              <span>{objective}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Prerequisites Section */}
                  {courseData.prerequisites && courseData.prerequisites.length > 0 && (
                    <div className={`${styles["prerequisites-section"]} card border-0 shadow-sm mb-4`}>
                      <div className="card-body p-4">
                        <h3 className={`${styles["section-heading"]} mb-4`}>
                          <i className="fas fa-clipboard-list text-primary me-2"></i>
                          Prerequisites
                        </h3>
                        <ul className="list-unstyled">
                          {courseData.prerequisites.map((prereq, index) => (
                            <li key={`prereq-${index}-${prereq.substring(0, 20)}`} className="mb-2">
                              <i className="fas fa-chevron-right text-primary me-2"></i>
                              {prereq}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Target Audience Section */}
                  {courseData.target_audience && courseData.target_audience.length > 0 && (
                    <div className={`${styles["audience-section"]} card border-0 shadow-sm mb-4`}>
                      <div className="card-body p-4">
                        <h3 className={`${styles["section-heading"]} mb-4`}>
                          <i className="fas fa-users text-primary me-2"></i>
                          Who This Course Is For
                        </h3>
                        <div className="d-flex flex-wrap gap-2">
                          {courseData.target_audience.map((audience, index) => (
                            <span key={`audience-${index}-${audience}`} className="badge bg-primary bg-opacity-10 text-primary px-3 py-2">
                              {audience}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

"use client";

import { useState, useEffect } from 'react';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import styles from "./create-course.module.css";
import FilterButtons from '@/components/FilterButton';
import StartPage from './start';

export default function CreateCoursePage() {
    const [currentStepCreateCourse, setCurrentStepCreateCourse] = useState(0);

    const [selectedCourseType, setSelectedCourseType] = useState<string>('videos'); // Default value


    const [formData, setFormData] = useState({
        organizationName: '',
        organizationJoinId: '',
        adminName: '',
        email: '',
        phone: '',
        industry: '',
        size: '',
        website: '',
        description: ''
    });

    const handleCourseTypeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedCourseType(event.target.value);
    };

    const handleCreateCourseBtn = () =>{
        window.alert("Handle");
    }

    const addPrerequisite = () => {

    }

    const addLearningObjective = () => {
        
    }


    const addSection = (a:any) => {
        
    }
    const removeModule = (a:any) => {
        
    }
    const removeSection = (a:any) => {
        
    }
    const triggerFileUpload = (a:any,b:any) => {
        
    }
    const addModule = () => {
        
    }
    const saveCourseStructure = () => {
        
    }


    const handleInputChange = (e:any) => {
        const { name, value } = e.target;
        setFormData(prev => ({
        ...prev,
        [name]: value
        }));
    };

  return (
    <>
      {currentStepCreateCourse==0?
      (
        <StartPage setCurrentPage={setCurrentStepCreateCourse} />
      )
    : currentStepCreateCourse==1? (
        <div className={"main-content"}>
        <div className={styles["container"]}>
            {/* <!-- Step Indicator --> */}
            <div className={styles["step-indicator"]}>
                <div className={`${styles["step"]} ${styles["active"]}`}>
                    <div className={styles["step-circle"]}>1</div>
                    <div className={styles["step-label"]}>Course Details</div>
                </div>
                <div className={styles["step"]}>
                    <div className={styles["step-circle"]}>2</div>
                    <div className={styles["step-label"]}>Description</div>
                </div>
                <div className={styles["step"]}>
                    <div className={styles["step-circle"]}>3</div>
                    <div className={styles["step-label"]}>Structure</div>
                </div>
            </div>

            {/* <!-- Form Container --> */}
            <div className={styles["form-container"]}>
                <div className={styles["form-header"]}>
                    <h1>Add New Course</h1>
                    <p>Step 1: Enter basic course information</p>
                </div>

                <form id={styles["courseForm"]}>
                <div className={styles["form-group"]}>
                    <label htmlFor="courseType" className={styles["form-label"]}>
                        Type of Course
                    </label>
                    <div className={styles["radio-group"]}>
                        <label className={styles["radio-option"]}>
                        <input
                            type="radio"
                            name="courseType"
                            value="videos"
                            checked={selectedCourseType === 'videos'}
                            onChange={handleCourseTypeChange}
                        />
                        Only Videos
                        </label>
                        <label className={styles["radio-option"]}>
                        <input
                            type="radio"
                            name="courseType"
                            value="videos-tests"
                            checked={selectedCourseType === 'videos-tests'}
                            onChange={handleCourseTypeChange}
                        />
                        Videos + Test Preparation
                        </label>
                    </div>
                    </div>

                    <div className={styles["form-group"]}>
                        <label htmlFor="courseTitle" className={styles["form-label"]}>Course Title</label>
                        <input type="text" id="courseTitle" className={styles["form-control"]} placeholder="Enter the name of the course" required />
                    </div>

                    <div className={styles["form-group"]}>
                        <label htmlFor="courseCategory" className={styles["form-label"]}>Course Category</label>
                        <select id="courseCategory" defaultValue={""} className={styles["form-control"]} required>
                            <option value="" disabled>Select a category</option>
                            <option value="technology">Technology</option>
                            <option value="business">Business</option>
                            <option value="design">Design</option>
                            <option value="data-science">Data Science</option>
                            <option value="personal-development">Personal Development</option>
                            <option value="science">Science</option>
                        </select>
                    </div>

                    <div className={styles["form-group"]}>
                        <label htmlFor="completionTime" className={styles["form-label"]}>Estimated Completion Time</label>
                        <select id="completionTime" defaultValue={""} className={styles["form-control"]} required>
                            <option value="" disabled>Select duration</option>
                            <option value="1-week">1 Week</option>
                            <option value="2-weeks">2 Weeks</option>
                            <option value="1-month">1 Month</option>
                            <option value="2-months">2 Months</option>
                        </select>
                    </div>

                    <div className={styles["form-actions"]}>
                        <button type="button" className={`${styles["btn"]} ${styles["btn-secondary"]}`} onClick={()=>{setCurrentStepCreateCourse(0)}}>Back</button>
                        <button type="button" className={`${styles["btn"]} ${styles["btn-primary"]}`}  onClick={()=>{setCurrentStepCreateCourse(2)}}>Continue</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
    ) : currentStepCreateCourse==2 ? (
        <div className={"main-content"}>
        <div className={styles["container"]}>
            {/* <!-- Step Indicator --> */}
            <div className={styles["step-indicator"]}>
                <div className={`${styles["step"]} ${styles["completed"]}`}>
                    <div className={styles["step-circle"]}>✓</div>
                    <div className={styles["step-label"]}>Course Details</div>
                </div>
                <div className={`${styles["step"]} ${styles["active"]}`}>
                    <div className={styles["step-circle"]}>2</div>
                    <div className={styles["step-label"]}>Description</div>
                </div>
                <div className={styles["step"]}>
                    <div className={styles["step-circle"]}>3</div>
                    <div className={styles["step-label"]}>Structure</div>
                </div>
            </div>

            {/* <!-- Form Container --> */}
            <div className={styles["form-container-2"]}>
                <div className={styles["form-header"]}>
                    <h1>Course Description</h1>
                    <p>Step 2: Add detailed information about your course</p>
                </div>

                <form id="courseForm">
                    <div className={styles["form-group"]}>
                        <label htmlFor="courseDescription" className={styles["form-label"]}>Course Description</label>
                        <textarea id="courseDescription" className={styles["form-control"]} placeholder="Enter description of the course" maxLength={1000} required></textarea>
                        <div className={styles["word-counter"]} id="wordCounter">0/200 words</div>
                    </div>

                    <div className={styles["form-group"]}>
                        <label htmlFor="courseLevel" className={styles["form-label"]}>Level of Course</label>
                        <select id="courseLevel" defaultValue={""} className={styles["form-control"]} required>
                            <option value="" disabled>Select difficulty level</option>
                            <option value="easy">Easy</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="hard">Hard</option>
                        </select>
                    </div>

                    <div className={styles["form-group"]}>
                        <label className={styles["form-label"]}>Target Audience</label>
                        <div className={styles["checkbox-group"]}>
                            <label className={styles["checkbox-option"]}>
                                <input type="checkbox" name="targetAudience" value="students" />
                                <span>Students</span>
                            </label>
                            <label className={styles["checkbox-option"]}>
                                <input type="checkbox" name="targetAudience" value="professionals" />
                                <span>Working Professionals</span>
                            </label>
                            <label className={styles["checkbox-option"]}>
                                <input type="checkbox" name="targetAudience" value="teachers" />
                                <span>Teachers</span>
                            </label>
                            <label className={styles["checkbox-option"]}>
                                <input type="checkbox" name="targetAudience" value="anyone" />
                                <span>Anyone</span>
                            </label>
                        </div>
                    </div>

                    <div className={styles["form-group"]}>
                        <label className={styles["form-label"]}>Prerequisites</label>
                        <div className={styles["prerequisites-container"]} id="prerequisitesContainer">
                            <div className={styles["prerequisite-item"]}>
                                <input 
                                    type="text" 
                                    className={styles["form-control"]} 
                                    placeholder="Enter prerequisite" 
                                    onChange={handleInputChange}
                                />
                                <button type="button" className={`${styles["list-btn"]} ${styles["add-btn"]}`} onClick={()=>{addPrerequisite()}}>+</button>
                            </div>
                        </div>
                    </div>

                    <div className={styles["form-group"]}>
                        <label className={styles["form-label"]}>What Will You Learn</label>
                        <div className={styles["dynamic-list"]} id="learningObjectivesContainer">
                            <div className={styles["list-item"]}>
                                <input 
                                    type="text" className={styles["form-control"]} 
                                    placeholder="Enter learning objective"
                                    onChange={handleInputChange}
                                />
                                <div className={styles["list-actions"]}>
                                    <button type="button" className={`${styles["list-btn"]} ${styles["add-btn"]}`}  onClick={()=>{addLearningObjective()}}>+</button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className={styles["form-actions"]}>
                        <button type="button" className={`${styles["btn"]} ${styles["btn-secondary"]}`} onClick={()=>{setCurrentStepCreateCourse(1)}}>Back</button>
                        <button type="button" className={`${styles["btn"]} ${styles["btn-primary"]}`} onClick={()=>{setCurrentStepCreateCourse(3)}}>Continue</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
    ) : (
        <>
        <div className={"main-content"}>
            <div className={styles["container"]}>
                {/* <!-- Step Indicator --> */}
                <div className={styles["step-indicator"]}>
                    <div className={`${styles["step"]} ${styles["completed"]}`}>
                        <div className={styles["step-circle"]}>✓</div>
                        <div className={styles["step-label"]}>Course Details</div>
                    </div>
                    <div className={`${styles["step"]} ${styles["completed"]}`}>
                        <div className={styles["step-circle"]}>✓</div>
                        <div className={styles["step-label"]}>Description</div>
                    </div>
                    <div className={`${styles["step"]} ${styles["active"]}`}>
                        <div className={styles["step-circle"]}>3</div>
                        <div className={styles["step-label"]}>Structure</div>
                    </div>
                </div>

                {/* <!-- Form Container --> */}
                <div className={styles["form-container-final"]}>
                    <div className={styles["form-header"]}>
                        <h1>Course Structure</h1>
                        <p>Step 3: Organize your course content with modules and sections</p>
                    </div>

                    {/* <!-- Divider Buttons --> */}
                    <div className={styles["divider-buttons"]}>
                        <button className={styles["active"]}>Course Modules</button>
                        <button>Preview</button>
                        <button>Settings</button>
                    </div>

                    {/* <!-- Modules Container --> */}
                    <div className={styles["modules-container"]} id="modulesContainer">
                        <div className={styles["module"]} data-module-id="1">
                            <div className={styles["module-header"]}>
                                <input 
                                    type="text" 
                                    className={styles["module-title"]} 
                                    value="Module 1: Introduction" 
                                    placeholder="Module title" 
                                    onChange={handleInputChange}
                                />
                                <div className={styles["module-actions"]}>
                                    <button className={`${styles["btn"]} ${styles["btn-small"]} ${styles["btn-secondary"]}`} onClick={()=>{addSection(this)}}>Add Section</button>
                                    <button className={`${styles["btn"]} ${styles["btn-small"]} ${styles["btn-danger"]}`} onClick={()=>{removeModule(this)}}>Remove</button>
                                </div>
                            </div>
                            <div className={styles["module-content"]}>
                                <div className={styles["section"]} data-section-id="1">
                                    <div className={styles["section-header"]}>
                                        <input 
                                            type="text" 
                                            className={styles["section-title"]} 
                                            value="Section 1.1: Welcome" 
                                            placeholder="Section title" 
                                            onChange={handleInputChange}
                                        />
                                        <div className={styles["section-actions"]}>
                                            <button className={`${styles["btn"]} ${styles["btn-small"]} ${styles["btn-danger"]}`} onClick={()=>{removeSection(this)}}>Remove</button>
                                        </div>
                                    </div>
                                    <div className={styles["section-content"]}>
                                        <div className={styles["content-type"]}>
                                            <h4>Video Content</h4>
                                            <div className={styles["upload-area"]} onClick={()=>{triggerFileUpload('video', this)}}>
                                                <div className={styles["upload-icon"]}>🎬</div>
                                                <div className={styles["upload-text"]}>Upload Video File</div>
                                                <div className={styles["upload-subtext"]}>MP4, MOV, AVI (Max 2GB)</div>
                                            </div>
                                        </div>
                                        <div className={styles["content-type"]}>
                                            <h4>Presentation Materials</h4>
                                            <div className={styles["upload-area"]} onClick={()=>{triggerFileUpload('presentation', this)}}>
                                                <div className={styles["upload-icon"]}>📊</div>
                                                <div className={styles["upload-text"]}>Upload PDF/PPT</div>
                                                <div className={styles["upload-subtext"]}>PDF, PPT, PPTX (Max 100MB)</div>
                                            </div>
                                        </div>
                                        <div className={styles["content-type"]}>
                                            <h4>Written Content</h4>
                                            <textarea className={styles["form-control"]} placeholder="Enter written content for this section..."></textarea>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* <!-- Action Buttons --> */}
                    <div className="action-buttons">
                        <button type="button" className={`${styles["btn"]} ${styles["btn-secondary"]}`} onClick={()=>{setCurrentStepCreateCourse(2)}}>Back</button>
                        <button className={`${styles["btn"]} ${styles["btn-secondary"]}`} onClick={()=>{addModule()}}>Add Module</button>
                        <button className={`${styles["btn"]} ${styles["btn-primary"]}`} onClick={()=>{saveCourseStructure()}}>Finish & Save</button>
                    </div>

                    {/* <!-- Success Message --> */}
                    <div className={styles["success-message"]} id="successMessage">
                        <div className={styles["success-icon"]}>✅</div>
                        <h2>Course Successfully Created!</h2>
                        <p>Your course has been saved and will be visible on BrillX after server approval.</p>
                        <button className={`${styles["btn"]} ${styles["btn-primary"]}`} onClick={()=>{setCurrentStepCreateCourse(0)}}>Return to Dashboard</button>
                    </div>
                </div>
            </div>
        </div>

        {/* <!-- Confetti Canvas --> */}
        <canvas id="confetti-canvas"></canvas>
        </>
    )
    
    }

    </>
  );
}

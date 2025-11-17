"use client";

import { useState, useRef } from 'react';
import { useAuth, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import styles from "./create-course.module.css";
import FilterButtons from '@/components/FilterButton';
import StartPage from './start';


interface Module {
    id: number;
    title: string;
    sections: Section[];
}

interface Section {
    id: number;
    moduleId: number;
    title: string;
    videoFile?: File;
    presentationFile?: File;
    writtenContent: string;
}

interface CourseData {
    // Step 1
    courseType: string;
    courseTitle: string;
    courseCategory: string;
    completionTime: string;
    
    // Step 2
    courseDescription: string;
    courseLevel: string;
    targetAudience: string[];
    prerequisites: string[];
    learningObjectives: string[];
    
    // Step 3
    modules: Module[];
}


export function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas') as HTMLCanvasElement | null;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.display = 'block';

    interface Confetto {
        color: { front: string; back: string };
        dimensions: { x: number; y: number };
        position: { x: number; y: number };
        rotation: number;
        scale: { x: number; y: number };
        velocity: { x: number; y: number };
    }

    const confetti: Confetto[] = [];
    const confettiCount = 150;
    const gravity = 0.5;
    const terminalVelocity = 5;
    const drag = 0.075;

    const colors = [
        { front: '#2563eb', back: '#1d4ed8' },
        { front: '#0ea5e9', back: '#0284c7' },
        { front: '#06b6d4', back: '#0891b2' },
        { front: '#059669', back: '#047857' }
    ];

    // Initialize confetti particles
    for (let i = 0; i < confettiCount; i++) {
        confetti.push({
            color: colors[Math.floor(Math.random() * colors.length)],
            dimensions: {
                x: Math.random() * 10 + 10,
                y: Math.random() * 10 + 10
            },
            position: {
                x: Math.random() * canvas.width,
                y: canvas.height * 0.25 + Math.random() * canvas.height * 0.25
            },
            rotation: Math.random() * 2 * Math.PI,
            scale: { x: 1, y: 1 },
            velocity: {
                x: Math.random() * 50 - 25,
                y: Math.random() * 50 + 50
            }
        });
    }

    function updateConfetti() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        confetti.forEach((confetto, index) => {
            const width = confetto.dimensions.x * confetto.scale.x;
            const height = confetto.dimensions.y * confetto.scale.y;

            // Apply forces
            confetto.velocity.x -= confetto.velocity.x * drag;
            confetto.velocity.y = Math.min(confetto.velocity.y + gravity, terminalVelocity);
            confetto.velocity.x += Math.random() > 0.5 ? Math.random() : -Math.random();

            // Update positions
            confetto.position.x += confetto.velocity.x;
            confetto.position.y += confetto.velocity.y;

            confetto.rotation += confetto.velocity.x / 100;

            // Remove when out of frame
            if (confetto.position.y >= canvas.height) {
                confetti.splice(index, 1);
            } else {
                ctx.save();
                ctx.translate(confetto.position.x, confetto.position.y);
                ctx.rotate(confetto.rotation);

                ctx.fillStyle = confetto.color.front;
                ctx.fillRect(-width / 2, -height / 2, width, height);

                ctx.restore();
            }
        });

        if (confetti.length > 0) {
            requestAnimationFrame(updateConfetti);
        } else {
            canvas.style.display = 'none';
        }
    }

    updateConfetti();
}

export default function CreateCoursePage() {
    const [currentStepCreateCourse, setCurrentStepCreateCourse] = useState(0);
    const { isLoaded, userId, getToken } = useAuth();

    const [courseData, setCourseData] = useState<CourseData>({
        courseType: 'videos',
        courseTitle: '',
        courseCategory: '',
        completionTime: '',
        courseDescription: '',
        courseLevel: '',
        targetAudience: [],
        prerequisites: [''],
        learningObjectives: [''],
        modules: [{
            id: 1,
            title: 'Module 1: Introduction',
            sections: [{
                id: 1,
                moduleId: 1,
                title: 'Section 1.1: Welcome',
                writtenContent: ''
            }]
        }]
    });

    const [moduleIdCounter, setModuleIdCounter] = useState(2);
    const [sectionIdCounter, setSectionIdCounter] = useState(2);
    const [showSuccessMessage, setShowSuccessMessage] = useState(false);
    const videoFileRefs = useRef<{[key: string]: HTMLInputElement | null}>({});
    const presentationFileRefs = useRef<{[key: string]: HTMLInputElement | null}>({});

    // Step 1 handlers
    const handleCourseTypeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setCourseData(prev => ({...prev, courseType: event.target.value}));
    };

    const handleStep1Change = (field: string, value: string) => {
        setCourseData(prev => ({...prev, [field]: value}));
    };

    // Step 2 handlers
    const handleTargetAudienceChange = (value: string, checked: boolean) => {
        setCourseData(prev => ({
            ...prev,
            targetAudience: checked 
                ? [...prev.targetAudience, value]
                : prev.targetAudience.filter(v => v !== value)
        }));
    };

    const addPrerequisite = () => {
        setCourseData(prev => ({
            ...prev,
            prerequisites: [...prev.prerequisites, '']
        }));
    };

    const updatePrerequisite = (index: number, value: string) => {
        setCourseData(prev => ({
            ...prev,
            prerequisites: prev.prerequisites.map((p, i) => i === index ? value : p)
        }));
    };

    const removePrerequisite = (index: number) => {
        setCourseData(prev => ({
            ...prev,
            prerequisites: prev.prerequisites.filter((_, i) => i !== index)
        }));
    };

    const addLearningObjective = () => {
        setCourseData(prev => ({
            ...prev,
            learningObjectives: [...prev.learningObjectives, '']
        }));
    };

    const updateLearningObjective = (index: number, value: string) => {
        setCourseData(prev => ({
            ...prev,
            learningObjectives: prev.learningObjectives.map((l, i) => i === index ? value : l)
        }));
    };

    const removeLearningObjective = (index: number) => {
        setCourseData(prev => ({
            ...prev,
            learningObjectives: prev.learningObjectives.filter((_, i) => i !== index)
        }));
    };

    // Step 3 handlers
    const addModule = () => {
        const newModule: Module = {
            id: moduleIdCounter,
            title: `Module ${moduleIdCounter}: `,
            sections: []
        };
        setCourseData(prev => ({
            ...prev,
            modules: [...prev.modules, newModule]
        }));
        setModuleIdCounter(prev => prev + 1);
    };

    const removeModule = (moduleId: number) => {
        setCourseData(prev => ({
            ...prev,
            modules: prev.modules.filter(m => m.id !== moduleId)
        }));
    };

    const updateModuleTitle = (moduleId: number, title: string) => {
        setCourseData(prev => ({
            ...prev,
            modules: prev.modules.map(m => 
                m.id === moduleId ? {...m, title} : m
            )
        }));
    };

    const addSection = (moduleId: number) => {
        const newSection: Section = {
            id: sectionIdCounter,
            moduleId,
            title: `Section ${sectionIdCounter}: `,
            writtenContent: ''
        };
        
        setCourseData(prev => ({
            ...prev,
            modules: prev.modules.map(m => 
                m.id === moduleId 
                    ? {...m, sections: [...m.sections, newSection]}
                    : m
            )
        }));
        setSectionIdCounter(prev => prev + 1);
    };

    const removeSection = (moduleId: number, sectionId: number) => {
        setCourseData(prev => ({
            ...prev,
            modules: prev.modules.map(m => 
                m.id === moduleId 
                    ? {...m, sections: m.sections.filter(s => s.id !== sectionId)}
                    : m
            )
        }));
    };

    const updateSectionTitle = (moduleId: number, sectionId: number, title: string) => {
        setCourseData(prev => ({
            ...prev,
            modules: prev.modules.map(m => 
                m.id === moduleId 
                    ? {
                        ...m, 
                        sections: m.sections.map(s => 
                            s.id === sectionId ? {...s, title} : s
                        )
                    }
                    : m
            )
        }));
    };

    const updateSectionContent = (moduleId: number, sectionId: number, writtenContent: string) => {
        setCourseData(prev => ({
            ...prev,
            modules: prev.modules.map(m => 
                m.id === moduleId 
                    ? {
                        ...m, 
                        sections: m.sections.map(s => 
                            s.id === sectionId ? {...s, writtenContent} : s
                        )
                    }
                    : m
            )
        }));
    };

    const handleFileUpload = (moduleId: number, sectionId: number, type: 'video' | 'presentation', file: File) => {
        setCourseData(prev => ({
            ...prev,
            modules: prev.modules.map(m => 
                m.id === moduleId 
                    ? {
                        ...m, 
                        sections: m.sections.map(s => 
                            s.id === sectionId 
                                ? {...s, [type === 'video' ? 'videoFile' : 'presentationFile']: file} 
                                : s
                        )
                    }
                    : m
            )
        }));
    };

    const triggerFileUpload = (type: 'video' | 'presentation', moduleId: number, sectionId: number) => {
        const key = `${type}-${moduleId}-${sectionId}`;
        const refs = type === 'video' ? videoFileRefs : presentationFileRefs;
        refs.current[key]?.click();
    };

    

    const saveCourseStructure = async () => {
        try {
            // Get Clerk token
                const token = await getToken();
                
                // Step 1: Create course with metadata
                const courseDataPayload = {
                    courseType: courseData.courseType,
                    courseTitle: courseData.courseTitle,
                    courseCategory: courseData.courseCategory,
                    completionTime: courseData.completionTime,
                    courseDescription: courseData.courseDescription,
                    courseLevel: courseData.courseLevel,
                    targetAudience: courseData.targetAudience,
                    prerequisites: courseData.prerequisites.filter(p => p.trim() !== ''),
                    learningObjectives: courseData.learningObjectives.filter(l => l.trim() !== ''),
                };
        
                const moduleStructure = courseData.modules.map(module => ({
                    id: module.id,
                    title: module.title,
                    sections: module.sections.map(section => ({
                        id: section.id,
                        moduleId: section.moduleId,
                        title: section.title,
                        writtenContent: section.writtenContent,
                        hasVideo: !!section.videoFile,
                        hasPresentation: !!section.presentationFile
                    }))
                }));
        
                const formData1 = new FormData();
                formData1.append('courseData', JSON.stringify(courseDataPayload));
                formData1.append('moduleStructure', JSON.stringify(moduleStructure));
        
                const response1 = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/courses/create`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: formData1
                });
        
                if (!response1.ok) {
                    throw new Error('Failed to create course');
                }
        
                const result1 = await response1.json();
                const courseId = result1.course_id;
        
                // Step 2: Upload files
                const formData2 = new FormData();
                courseData.modules.forEach(module => {
                    module.sections.forEach(section => {
                        if (section.videoFile) {
                            const videoBlob = new Blob([section.videoFile], { type: section.videoFile.type });
                            formData2.append('files', videoBlob, `video_${module.id}_${section.id}.${section.videoFile.name.split('.').pop()}`);
                        }
                        if (section.presentationFile) {
                            const presentationBlob = new Blob([section.presentationFile], { type: section.presentationFile.type });
                            formData2.append('files', presentationBlob, `presentation_${module.id}_${section.id}.${section.presentationFile.name.split('.').pop()}`);
                        }
                    });
                });
        
                const response2 = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/courses/upload-files/${courseId}`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: formData2
                });
        
                if (response2.ok) {
                    setShowSuccessMessage(true);
                } else {
                    alert('Error uploading files. Please try again.');
                }

                window.alert("Uploaded");
                document.location.href = "/create-course";

            } catch (error) {
                console.error('Error:', error);
                alert('Error creating course. Please try again.');
            }
        };

    const validateStep1 = () => {
        return courseData.courseTitle && courseData.courseCategory && courseData.completionTime;
    };

    const validateStep2 = () => {
        return courseData.courseDescription && courseData.courseLevel && courseData.targetAudience.length > 0;
    };

    return (
        <>
            {currentStepCreateCourse === 0 ? (
                <StartPage setCurrentPage={setCurrentStepCreateCourse} />
            ) : currentStepCreateCourse === 1 ? (
                <div className={"main-content"}>
                    <div className={styles["container"]}>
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
                                                checked={courseData.courseType === 'videos'}
                                                onChange={handleCourseTypeChange}
                                            />
                                            Only Videos
                                        </label>
                                        <label className={styles["radio-option"]}>
                                            <input
                                                type="radio"
                                                name="courseType"
                                                value="videos-tests"
                                                checked={courseData.courseType === 'videos-tests'}
                                                onChange={handleCourseTypeChange}
                                            />
                                            Videos + Test Preparation
                                        </label>
                                    </div>
                                </div>

                                <div className={styles["form-group"]}>
                                    <label htmlFor="courseTitle" className={styles["form-label"]}>Course Title</label>
                                    <input 
                                        type="text" 
                                        id="courseTitle" 
                                        className={styles["form-control"]} 
                                        placeholder="Enter the name of the course" 
                                        value={courseData.courseTitle}
                                        onChange={(e) => handleStep1Change('courseTitle', e.target.value)}
                                        required 
                                    />
                                </div>

                                <div className={styles["form-group"]}>
                                    <label htmlFor="courseCategory" className={styles["form-label"]}>Course Category</label>
                                    <select 
                                        id="courseCategory" 
                                        value={courseData.courseCategory} 
                                        className={styles["form-control"]} 
                                        onChange={(e) => handleStep1Change('courseCategory', e.target.value)}
                                        required
                                    >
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
                                    <select 
                                        id="completionTime" 
                                        value={courseData.completionTime} 
                                        className={styles["form-control"]} 
                                        onChange={(e) => handleStep1Change('completionTime', e.target.value)}
                                        required
                                    >
                                        <option value="" disabled>Select duration</option>
                                        <option value="1-week">1 Week</option>
                                        <option value="2-weeks">2 Weeks</option>
                                        <option value="1-month">1 Month</option>
                                        <option value="2-months">2 Months</option>
                                    </select>
                                </div>

                                <div className={styles["form-actions"]}>
                                    <button type="button" className={`${styles["btn"]} ${styles["btn-secondary"]}`} onClick={() => setCurrentStepCreateCourse(0)}>Back</button>
                                    <button 
                                        type="button" 
                                        className={`${styles["btn"]} ${styles["btn-primary"]}`} 
                                        onClick={() => {
                                            if (validateStep1()) {
                                                setCurrentStepCreateCourse(2);
                                            } else {
                                                alert('Please fill all required fields');
                                            }
                                        }}
                                    >
                                        Continue
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            ) : currentStepCreateCourse === 2 ? (
                <div className={"main-content"}>
                    <div className={styles["container"]}>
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

                        <div className={styles["form-container-2"]}>
                            <div className={styles["form-header"]}>
                                <h1>Course Description</h1>
                                <p>Step 2: Add detailed information about your course</p>
                            </div>

                            <form id="courseForm">
                                <div className={styles["form-group"]}>
                                    <label htmlFor="courseDescription" className={styles["form-label"]}>Course Description</label>
                                    <textarea 
                                        id="courseDescription" 
                                        className={styles["form-control"]} 
                                        placeholder="Enter description of the course" 
                                        maxLength={1000} 
                                        value={courseData.courseDescription}
                                        onChange={(e) => setCourseData(prev => ({...prev, courseDescription: e.target.value}))}
                                        required
                                    />
                                    <div className={styles["word-counter"]}>{courseData.courseDescription.split(' ').filter(w => w).length}/200 words</div>
                                </div>

                                <div className={styles["form-group"]}>
                                    <label htmlFor="courseLevel" className={styles["form-label"]}>Level of Course</label>
                                    <select 
                                        id="courseLevel" 
                                        value={courseData.courseLevel} 
                                        className={styles["form-control"]} 
                                        onChange={(e) => setCourseData(prev => ({...prev, courseLevel: e.target.value}))}
                                        required
                                    >
                                        <option value="" disabled>Select difficulty level</option>
                                        <option value="easy">Easy</option>
                                        <option value="intermediate">Intermediate</option>
                                        <option value="hard">Hard</option>
                                    </select>
                                </div>

                                <div className={styles["form-group"]}>
                                    <label className={styles["form-label"]}>Target Audience</label>
                                    <div className={styles["checkbox-group"]}>
                                        {['students', 'professionals', 'teachers', 'anyone'].map(audience => (
                                            <label key={audience} className={styles["checkbox-option"]}>
                                                <input 
                                                    type="checkbox" 
                                                    name="targetAudience" 
                                                    value={audience} 
                                                    checked={courseData.targetAudience.includes(audience)}
                                                    onChange={(e) => handleTargetAudienceChange(audience, e.target.checked)}
                                                />
                                                <span>{audience.charAt(0).toUpperCase() + audience.slice(1)}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className={styles["form-group"]}>
                                    <label className={styles["form-label"]}>Prerequisites</label>
                                    <div className={styles["prerequisites-container"]}>
                                        {courseData.prerequisites.map((prereq, index) => (
                                            <div key={index} className={styles["prerequisite-item"]}>
                                                <input 
                                                    type="text" 
                                                    className={styles["form-control"]} 
                                                    placeholder="Enter prerequisite" 
                                                    value={prereq}
                                                    onChange={(e) => updatePrerequisite(index, e.target.value)}
                                                />
                                                <button 
                                                    type="button" 
                                                    className={`${styles["list-btn"]} ${styles["add-btn"]}`} 
                                                    onClick={addPrerequisite}
                                                >
                                                    +
                                                </button>
                                                {courseData.prerequisites.length > 1 && (
                                                    <button 
                                                        type="button" 
                                                        className={`${styles["list-btn"]} ${styles["remove-btn"]}`} 
                                                        onClick={() => removePrerequisite(index)}
                                                    >
                                                        -
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className={styles["form-group"]}>
                                    <label className={styles["form-label"]}>What Will You Learn</label>
                                    <div className={styles["dynamic-list"]}>
                                        {courseData.learningObjectives.map((objective, index) => (
                                            <div key={index} className={styles["list-item"]}>
                                                <input 
                                                    type="text" 
                                                    className={styles["form-control"]} 
                                                    placeholder="Enter learning objective"
                                                    value={objective}
                                                    onChange={(e) => updateLearningObjective(index, e.target.value)}
                                                />
                                                <div className={styles["list-actions"]}>
                                                    <button 
                                                        type="button" 
                                                        className={`${styles["list-btn"]} ${styles["add-btn"]}`} 
                                                        onClick={addLearningObjective}
                                                    >
                                                        +
                                                    </button>
                                                    {courseData.learningObjectives.length > 1 && (
                                                        <button 
                                                            type="button" 
                                                            className={`${styles["list-btn"]} ${styles["remove-btn"]}`} 
                                                            onClick={() => removeLearningObjective(index)}
                                                        >
                                                            -
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className={styles["form-actions"]}>
                                    <button type="button" className={`${styles["btn"]} ${styles["btn-secondary"]}`} onClick={() => setCurrentStepCreateCourse(1)}>Back</button>
                                    <button 
                                        type="button" 
                                        className={`${styles["btn"]} ${styles["btn-primary"]}`} 
                                        onClick={() => {
                                            if (validateStep2()) {
                                                setCurrentStepCreateCourse(3);
                                            } else {
                                                alert('Please fill all required fields');
                                            }
                                        }}
                                    >
                                        Continue
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            ) : (
                <div className={"main-content"}>
                    <div className={styles["container"]}>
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

                        <div className={styles["form-container-final"]}>
                            <div className={styles["form-header"]}>
                                <h1>Course Structure</h1>
                                <p>Step 3: Organize your course content with modules and sections</p>
                            </div>

                            <div className={styles["divider-buttons"]}>
                                <button className={styles["active"]}>Course Modules</button>
                                <button>Preview</button>
                                <button>Settings</button>
                            </div>

                            <div className={styles["modules-container"]}>
                                {courseData.modules.map((module) => (
                                    <div key={module.id} className={styles["module"]}>
                                        <div className={styles["module-header"]}>
                                            <input 
                                                type="text" 
                                                className={styles["module-title"]} 
                                                value={module.title} 
                                                placeholder="Module title" 
                                                onChange={(e) => updateModuleTitle(module.id, e.target.value)}
                                            />
                                            <div className={styles["module-actions"]}>
                                                <button 
                                                    className={`${styles["btn"]} ${styles["btn-small"]} ${styles["btn-secondary"]}`} 
                                                    onClick={() => addSection(module.id)}
                                                >
                                                    Add Section
                                                </button>
                                                {courseData.modules.length > 1 && (
                                                    <button 
                                                        className={`${styles["btn"]} ${styles["btn-small"]} ${styles["btn-danger"]}`} 
                                                        onClick={() => removeModule(module.id)}
                                                    >
                                                        Remove
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <div className={styles["module-content"]}>
                                            {module.sections.map((section) => (
                                                <div key={section.id} className={styles["section"]}>
                                                    <div className={styles["section-header"]}>
                                                        <input 
                                                            type="text" 
                                                            className={styles["section-title"]} 
                                                            value={section.title} 
                                                            placeholder="Section title" 
                                                            onChange={(e) => updateSectionTitle(module.id, section.id, e.target.value)}
                                                        />
                                                        <div className={styles["section-actions"]}>
                                                            <button 
                                                                className={`${styles["btn"]} ${styles["btn-small"]} ${styles["btn-danger"]}`} 
                                                                onClick={() => removeSection(module.id, section.id)}
                                                            >
                                                                Remove
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <div className={styles["section-content"]}>
                                                        <div className={styles["content-type"]}>
                                                            <h4>Video Content</h4>
                                                            <input 
                                                                type="file"
                                                                ref={el => videoFileRefs.current[`video-${module.id}-${section.id}`] = el}
                                                                style={{display: 'none'}}
                                                                accept="video/*"
                                                                onChange={(e) => {
                                                                    if (e.target.files?.[0]) {
                                                                        handleFileUpload(module.id, section.id, 'video', e.target.files[0]);
                                                                    }
                                                                }}
                                                            />
                                                            <div 
                                                                className={styles["upload-area"]} 
                                                                onClick={() => triggerFileUpload('video', module.id, section.id)}
                                                            >
                                                                <div className={styles["upload-icon"]}>🎬</div>
                                                                <div className={styles["upload-text"]}>
                                                                    {section.videoFile ? section.videoFile.name : 'Upload Video File'}
                                                                </div>
                                                                <div className={styles["upload-subtext"]}>MP4, MOV, AVI (Max 2GB)</div>
                                                            </div>
                                                        </div>
                                                        <div className={styles["content-type"]}>
                                                            <h4>Presentation Materials</h4>
                                                            <input 
                                                                type="file"
                                                                ref={el => presentationFileRefs.current[`presentation-${module.id}-${section.id}`] = el}
                                                                style={{display: 'none'}}
                                                                accept=".pdf,.ppt,.pptx"
                                                                onChange={(e) => {
                                                                    if (e.target.files?.[0]) {
                                                                        handleFileUpload(module.id, section.id, 'presentation', e.target.files[0]);
                                                                    }
                                                                }}
                                                            />
                                                            <div 
                                                                className={styles["upload-area"]} 
                                                                onClick={() => triggerFileUpload('presentation', module.id, section.id)}
                                                            >
                                                                <div className={styles["upload-icon"]}>📊</div>
                                                                <div className={styles["upload-text"]}>
                                                                    {section.presentationFile ? section.presentationFile.name : 'Upload PDF/PPT'}
                                                                </div>
                                                                <div className={styles["upload-subtext"]}>PDF, PPT, PPTX (Max 100MB)</div>
                                                            </div>
                                                        </div>
                                                        <div className={styles["content-type"]}>
                                                            <h4>Written Content</h4>
                                                            <textarea 
                                                                className={styles["form-control"]} 
                                                                placeholder="Enter written content for this section..."
                                                                value={section.writtenContent}
                                                                onChange={(e) => updateSectionContent(module.id, section.id, e.target.value)}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="action-buttons">
                                <button type="button" className={`${styles["btn"]} ${styles["btn-secondary"]}`} onClick={() => setCurrentStepCreateCourse(2)}>Back</button>
                                <button className={`${styles["btn"]} ${styles["btn-secondary"]}`} onClick={addModule}>Add Module</button>
                                <button className={`${styles["btn"]} ${styles["btn-primary"]}`} onClick={saveCourseStructure}>Finish & Save</button>
                            </div>

                            {showSuccessMessage && (
                                <div className={styles["success-message"]}>
                                    <div className={styles["success-icon"]}>✅</div>
                                    <h2>Course Successfully Created!</h2>
                                    <p>Your course has been saved and will be visible on BrillX after server approval.</p>
                                    <button className={`${styles["btn"]} ${styles["btn-primary"]}`} onClick={() => {
                                        setShowSuccessMessage(false);
                                        setCurrentStepCreateCourse(0);
                                    }}>Return to Dashboard</button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

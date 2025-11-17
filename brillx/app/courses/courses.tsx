"use client";

import { useState, useEffect } from 'react';
import { useAuth, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import img from 'next/image';
import DashNav from "@/components/DashNav";
import styles from "./courses.module.css";
import FilterButtons from '@/components/FilterButton';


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
  modules: any[]; // Or define a more specific type for modules
  created_at: string;
  updated_at: string;
}


export default function CoursePage() {
  const { isLoaded, userId, getToken } = useAuth();
  
  const [coursesData, setCoursesData] = useState<Course[]>([]);

  
    const callProtected = async () => {
        const token = await getToken(); // Clerk session JWT
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/courses`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          const data = await res.json();
          if(data.success){
              setCoursesData(data.courses)
              // console.log(data)
          }
    };
      
        // Filter students based on active filter
    useEffect(() => {
          const fetchData = async () => {
              console.log("Fetching data...");
              await callProtected();
          };
          fetchData();
          
      }, []);


  return (
    <>
      <div className="main-content" id="mainContent">
  <div className={styles["courses-container"]}>
    <div className={styles["courses-header"]}>
      <h1>My Courses</h1>
    </div>

    {/* <FilterButtons
        filters={['All', 'Frontend', 'Backend', 'Design']}
        onFilterChange={(filter) => console.log('Selected:', filter)}
        defaultActiveIndex={0}
        styles={{
          filterButtons: styles['filter-buttons'],
          filterBtn: styles['filter-btn'],
          active: styles['active']
        }}
      /> */}

    <div className={styles["courses-grid"]}>
      {coursesData.length > 0 ? (
        coursesData.map((course) => (
          <div 
            key={course._id} 
            className={styles["course-card"]}
          >
            <div className={styles["course-image"]}>
              <img 
                src={`/images/${course.course_category}.jpg`} 
                alt={course.course_title} 
                className={styles["course-img"]} 
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/default-course.jpg';
                }}
              />
            </div>
            <div className={styles["course-content"]}>
              <span className={styles["course-category"]}>
                {course.course_category.charAt(0).toUpperCase() + course.course_category.slice(1)}
              </span>
              <h3 className={styles["course-title"]}>{course.course_title}</h3>
              <p className={styles["course-description"]}>{course.course_description}</p>
              
              <div className={styles["skills-section"]}>
                <div className={styles["skills-label"]}>Skills you'll gain:</div>
                <div className={styles["skills-list"]}>
                  {course.learning_objectives?.slice(0, 5).map((skill, index) => (
                    <span key={index} className={styles["skill-tag"]}>{skill}</span>
                  ))}
                </div>
              </div>
              
              <div className={styles["course-meta"]}>
                <div className={styles["rating"]}>
                  <div className={styles["stars"]}>
                    {/* Static 5-star display - you can make this dynamic if you add rating to your data */}
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star"></i>
                    <i className="fas fa-star-half-alt"></i>
                  </div>
                  <span className={styles["rating-value"]}>4.5</span>
                  <span className={styles["rating-count"]}>(0)</span>
                </div>
                <div className={styles["duration"]}>
                  <i className="far fa-clock"></i>
                  <span>{course.completion_time}</span>
                </div>
              </div>
              
              <div className={styles["enroll-section"]}>
                <button className={styles["enroll-btn"]} onClick={()=>{document.location.href=`/courses/${course.course_id}`}}>
                  <i className="fas fa-play-circle"></i>
                  {/* {course.status === 'pending_approval' ? 'Pending' : 'Continue'} */}
                  Start
                </button>
              </div>
            </div>
          </div>
        ))
      ) : (
        <p>No courses available</p>
      )}
    </div>
  </div>
</div>

    </>
  );
}

"use client";

import { useState, useEffect } from 'react';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import img from 'next/image';
import DashNav from "@/components/DashNav";
import styles from "./courses.module.css";
import FilterButtons from '@/components/FilterButton';

export default function CoursePage() {

  const refreshData = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    // alert("Button clicked!");
  };


  return (
    <>
      <div className="main-content" id="mainContent">
        <div className={styles["courses-container"]}>
      <div className={styles["courses-header"]}>
        <h1>My Courses</h1>
      </div>
      
      <FilterButtons
        filters={['All', 'Frontend', 'Backend', 'Design']}
        onFilterChange={(filter) => console.log('Selected:', filter)}
        defaultActiveIndex={0}
        styles={{
          filterButtons: styles['filter-buttons'],
          filterBtn: styles['filter-btn'],
          active: styles['active']
        }}
      />


<div className={styles["courses-grid"]}>
  {/* <!-- Course Card 1 --> */}
  <div className={`${styles["course-card"]} ${styles["featured"]}`}>
    <div className={styles["course-image"]}>
      <img src="/images/web-dev.jpg" alt="Web Development" className={styles["course-img"]} />
    </div>
    <div className={styles["course-content"]}>
      <span className={styles["course-category"]}>Web Development</span>
      <h3 className={styles["course-title"]}>Full-Stack Web Development</h3>
      <p className={styles["course-description"]}>Master modern web development with HTML, CSS, JavaScript, React, Node.js, and databases.</p>
      
      <div className={styles["skills-section"]}>
        <div className={styles["skills-label"]}>Skills you'll gain:</div>
        <div className={styles["skills-list"]}>
          <span className={styles["skill-tag"]}>HTML5</span>
          <span className={styles["skill-tag"]}>CSS3</span>
          <span className={styles["skill-tag"]}>JavaScript</span>
          <span className={styles["skill-tag"]}>React</span>
          <span className={styles["skill-tag"]}>Node.js</span>
        </div>
      </div>
      
      <div className={styles["course-meta"]}>
        <div className={styles["rating"]}>
          <div className={styles["stars"]}>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="fas fa-star-half-alt"></i>
          </div>
          <span className={styles["rating-value"]}>4.5</span>
          <span className={styles["rating-count"]}>(1,243)</span>
        </div>
        <div className={styles["duration"]}>
          <i className="far fa-clock"></i>
          <span>8-10 weeks</span>
        </div>
      </div>
      
      <div className={styles["enroll-section"]}>
        <button className={styles["enroll-btn"]}>
          <i className="fas fa-play-circle"></i>
          Continue
        </button>
      </div>
    </div>
  </div>


{/* <!-- Course Card 2 --> */}
<div className={styles["course-card"]}>
  <div className={styles["course-image"]}>
    <img src="/images/Data-Analysis.jpg" alt="Data Science" className={styles["course-img"]} />
  </div>
  <div className={styles["course-content"]}>
    <span className={styles["course-category"]}>Data Science</span>
    <h3 className={styles["course-title"]}>Data Analysis with Python</h3>
    <p className={styles["course-description"]}>Learn to analyze and visualize data using Python, Pandas, NumPy, and Matplotlib.</p>
    
    <div className={styles["skills-section"]}>
      <div className={styles["skills-label"]}>Skills you'll gain:</div>
      <div className={styles["skills-list"]}>
        <span className={styles["skill-tag"]}>Python</span>
        <span className={styles["skill-tag"]}>Pandas</span>
        <span className={styles["skill-tag"]}>Data Visualization</span>
        <span className={styles["skill-tag"]}>Statistical Analysis</span>
      </div>
    </div>
    
    <div className={styles["course-meta"]}>
      <div className={styles["rating"]}>
        <div className={styles["stars"]}>
          <i className="fas fa-star"></i>
          <i className="fas fa-star"></i>
          <i className="fas fa-star"></i>
          <i className="fas fa-star"></i>
          <i className="far fa-star"></i>
        </div>
        <span className={styles["rating-value"]}>4.0</span>
        <span className={styles["rating-count"]}>(892)</span>
      </div>
      <div className={styles["duration"]}>
        <i className="far fa-clock"></i>
        <span>6-8 weeks</span>
      </div>
    </div>
    
    <div className={styles["enroll-section"]}>
      <button className={styles["enroll-btn"]}>
        <i className="fas fa-play-circle"></i>
        Continue
      </button>
    </div>
  </div>
</div>


  {/* <!-- Course Card 3 --> */}
  <div className={styles["course-card"]}>
    <div className={styles["course-image"]}>
      <img src="/images/ui.jpg" alt="UI/UX Design" className={styles["course-img"]} />
    </div>
    <div className={styles["course-content"]}>
      <span className={styles["course-category"]}>UI/UX Design</span>
      <h3 className={styles["course-title"]}>UI/UX Design Fundamentals</h3>
      <p className={styles["course-description"]}>Learn user-centered design principles, wireframing, prototyping, and usability testing.</p>
      
      <div className={styles["skills-section"]}>
        <div className={styles["skills-label"]}>Skills you'll gain:</div>
        <div className={styles["skills-list"]}>
          <span className={styles["skill-tag"]}>Figma</span>
          <span className={styles["skill-tag"]}>User Research</span>
          <span className={styles["skill-tag"]}>Wireframing</span>
          <span className={styles["skill-tag"]}>Prototyping</span>
        </div>
      </div>
      
      <div className={styles["course-meta"]}>
        <div className={styles["rating"]}>
          <div className={styles["stars"]}>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
          </div>
          <span className={styles["rating-value"]}>4.9</span>
          <span className={styles["rating-count"]}>(756)</span>
        </div>
        <div className={styles["duration"]}>
          <i className="far fa-clock"></i>
          <span>4-6 weeks</span>
        </div>
      </div>
      
      <div className={styles["enroll-section"]}>
        <button className={styles["enroll-btn"]}>
          <i className="fas fa-play-circle"></i>
          Continue
        </button>
      </div>
    </div>
  </div>


  {/* <!-- Course Card 4 --> */}
  <div className={styles["course-card"]}>
    <div className={styles["course-image"]}>
      <img src="/images/Introduction-To-Machine-Learning-1.jpg" alt="AI & Machine Learning" className={styles["course-img"]} />
    </div>
    <div className={styles["course-content"]}>
      <span className={styles["course-category"]}>AI & Machine Learning</span>
      <h3 className={styles["course-title"]}>Introduction to Machine Learning</h3>
      <p className={styles["course-description"]}>Understand the fundamentals of ML, algorithms, and how to build predictive models.</p>
      
      <div className={styles["skills-section"]}>
        <div className={styles["skills-label"]}>Skills you'll gain:</div>
        <div className={styles["skills-list"]}>
          <span className={styles["skill-tag"]}>Python</span>
          <span className={styles["skill-tag"]}>Scikit-learn</span>
          <span className={styles["skill-tag"]}>ML Algorithms</span>
          <span className={styles["skill-tag"]}>Model Evaluation</span>
        </div>
      </div>
      
      <div className={styles["course-meta"]}>
        <div className={styles["rating"]}>
          <div className={styles["stars"]}>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="fas fa-star-half-alt"></i>
          </div>
          <span className={styles["rating-value"]}>4.6</span>
          <span className={styles["rating-count"]}>(1,502)</span>
        </div>
        <div className={styles["duration"]}>
          <i className="far fa-clock"></i>
          <span>10-12 weeks</span>
        </div>
      </div>
      
      <div className={styles["enroll-section"]}>
        <button className={styles["enroll-btn"]}>
          <i className="fas fa-play-circle"></i>
          Continue
        </button>
      </div>
    </div>
  </div>


  {/* <!-- Course Card 5 --> */}
  <div className={styles["course-card"]}>
    <div className={styles["course-image"]}>
      <img src="/images/react.jpg" alt="Mobile Development" className={styles["course-img"]} />
    </div>
    <div className={styles["course-content"]}>
      <span className={styles["course-category"]}>Mobile Development</span>
      <h3 className={styles["course-title"]}>React Native Mobile Development</h3>
      <p className={styles["course-description"]}>Build cross-platform mobile apps for iOS and Android using React Native.</p>
      
      <div className={styles["skills-section"]}>
        <div className={styles["skills-label"]}>Skills you'll gain:</div>
        <div className={styles["skills-list"]}>
          <span className={styles["skill-tag"]}>React Native</span>
          <span className={styles["skill-tag"]}>JavaScript</span>
          <span className={styles["skill-tag"]}>Mobile UI</span>
          <span className={styles["skill-tag"]}>API Integration</span>
        </div>
      </div>
      
      <div className={styles["course-meta"]}>
        <div className={styles["rating"]}>
          <div className={styles["stars"]}>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="far fa-star"></i>
          </div>
          <span className={styles["rating-value"]}>4.2</span>
          <span className={styles["rating-count"]}>(634)</span>
        </div>
        <div className={styles["duration"]}>
          <i className="far fa-clock"></i>
          <span>8-10 weeks</span>
        </div>
      </div>
      
      <div className={styles["enroll-section"]}>
        <button className={styles["enroll-btn"]}>
          <i className="fas fa-play-circle"></i>
          Continue
        </button>
      </div>
    </div>
  </div>


  {/* <!-- Course Card 6 --> */}
  <div className={styles["course-card"]}>
    <div className={styles["course-image"]}>
      <img src="/images/1_uzqzUEViPe1kvrR6J70A0Q.png" alt="Cloud Computing" className={styles["course-img"]} />
    </div>
    <div className={styles["course-content"]}>
      <span className={styles["course-category"]}>Cloud Computing</span>
      <h3 className={styles["course-title"]}>AWS Cloud Practitioner</h3>
      <p className={styles["course-description"]}>Learn the fundamentals of AWS cloud services and prepare for the AWS certification.</p>
      
      <div className={styles["skills-section"]}>
        <div className={styles["skills-label"]}>Skills you'll gain:</div>
        <div className={styles["skills-list"]}>
          <span className={styles["skill-tag"]}>AWS</span>
          <span className={styles["skill-tag"]}>Cloud Computing</span>
          <span className={styles["skill-tag"]}>EC2</span>
          <span className={styles["skill-tag"]}>S3</span>
        </div>
      </div>
      
      <div className={styles["course-meta"]}>
        <div className={styles["rating"]}>
          <div className={styles["stars"]}>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
            <i className="fas fa-star"></i>
                   </div>
          <span className={styles["rating-value"]}>4.8</span>
          <span className={styles["rating-count"]}>(1,087)</span>
        </div>
        <div className={styles["duration"]}>
          <i className="far fa-clock"></i>
          <span>6-8 weeks</span>
        </div>
      </div>
      
        <div className={styles["enroll-section"]}>
        <button className={styles["enroll-btn"]}>
          <i className="fas fa-play-circle"></i>
          Continue
        </button>
        </div>
        </div>
    </div>
    </div>
    </div>
</div>

    </>
  );
}

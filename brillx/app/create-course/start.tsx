"use client";

import { useState, useEffect } from 'react';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import img from 'next/image';
import DashNav from "@/components/DashNav";
import styles from "./create-course.module.css";
import FilterButtons from '@/components/FilterButton';

type StartPageProps = {
    setCurrentPage: (page: number) => void; // Assuming setCurrentPage updates the current page state
  };
  
const StartPage: React.FC<StartPageProps> = ({ setCurrentPage }) => {
  return (
    <div className={"main-container"}>
        {/* <!-- Hero Section --> */}
        <section className={styles["hero"]}>
            <div className={`${styles["container"]} ${styles["hero-content"]}`}>
                <h1>Create and Share Your Knowledge</h1>
                <p>Create and publish high-quality learning experiences for millions of students on BrillX.</p>
                
                <div className={styles["animated-button"]}>
                    {/* <div className={styles["glow"]}></div> */}
                    {/* <a href="step1.html" className={`${styles["btn"]} ${styles["btn-primary"]} ${styles["btn-large"]}`}></a> */}
                    <button onClick={()=>{setCurrentPage(1)}} className={`${styles["btn"]} ${styles["btn-primary"]} ${styles["btn-large"]}`}>
                        Create Your Course
                        <svg aria-hidden="true" height="10" width="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M5 12h14M12 5l7 7-7 7"></path>
                        </svg>
                    </button>
                </div>
            </div>
        </section>
    </div>
  );
}

export default StartPage;

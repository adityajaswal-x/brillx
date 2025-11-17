"use client";

import { useState, useEffect } from 'react';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import img from 'next/image';
import DashNav from "@/components/DashNav";
import styles from "./batches.module.css";
import FilterButtons from '@/components/FilterButton';

export default function BatchesPage() {

  const refreshData = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    // alert("Button clicked!");
  };


  return (
    <>
      <div className="main-content" id="mainContent">
        <div className={styles["batches-container"]}>
        <div className={styles["batches-header"]}>
        <h1>Batches</h1>
        <div className={styles["batches-subtitle"]}>Manage your learning batches and track progress</div>
        </div>


      
      <FilterButtons
        filters={['All Batches', 'Active', 'Upcoming', 'Completed']}
        onFilterChange={(filter) => console.log('Selected:', filter)}
        defaultActiveIndex={0}
        styles={{
          filterButtons: styles['filter-buttons'],
          filterBtn: styles['filter-btn'],
          active: styles['active']
        }}
      />


      <div className={styles["batches-grid"]}>
        {/* <!-- Batch Card 1 - Professional Style --> */}
        <div className={styles["batch-card"]}>
          <div className={styles["batch-header"]}>
            <span className={styles["batch-category"]}>Web Development</span>
            <h3 className={styles["batch-title"]}>Full-Stack Development Program</h3>
            <div className={styles["batch-instructor"]}>
              <i className="fas fa-user-tie"></i>
              <span>Instructor: John Smith</span>
            </div>
            <div className={`${styles["status-indicator"]} ${styles["status-featured"]}`}>
              <div className={styles["status-dot"]}></div>
              Featured
            </div>
          </div>
          
          <div className={styles["batch-content"]}>
            <div className={styles["batch-meta"]}>
              <div className={styles["meta-item"]}>
                <div className={styles["meta-label"]}>Students</div>
                <div className={styles["meta-value"]}>24</div>
              </div>
              <div className={styles["meta-item"]}>
                <div className={styles["meta-label"]}>Duration</div>
                <div className={styles["meta-value"]}>12 Weeks</div>
              </div>
              <div className={styles["meta-item"]}>
                <div className={styles["meta-label"]}>Sessions</div>
                <div className={styles["meta-value"]}>36</div>
              </div>
            </div>


            <div className={styles["batch-schedule"]}>
              <div className={styles["schedule-item"]}>
                <div className={styles["schedule-icon"]}>
                  <i className="fas fa-calendar"></i>
                </div>
                <div className={styles["schedule-info"]}>
                  <div className={styles["schedule-label"]}>Days</div>
                  <div className={styles["schedule-value"]}>Mon, Wed, Fri</div>
                </div>
              </div>
              <div className={styles["schedule-item"]}>
                <div className={styles["schedule-icon"]}>
                  <i className="fas fa-clock"></i>
                </div>
                <div className={styles["schedule-info"]}>
                  <div className={styles["schedule-label"]}>Time</div>
                  <div className={styles["schedule-value"]}>10:00 - 12:00</div>
                </div>
              </div>
            </div>


            <div className={styles["batch-progress"]}>
              <div className={styles["progress-header"]}>
                <span className={styles["progress-label"]}>Your Progress</span>
                <span className={styles["progress-percentage"]}>65%</span>
              </div>
              <div className={styles["progress-bar"]}>
                <div className={styles["progress-fill"]} style={{width: "65%"}}></div>
              </div>
            </div>


            <div className={styles["batch-actions"]}>
              <button className={`${styles["btn"]} ${styles["btn-primary"]}`}>
                <i className="fas fa-play-circle"></i>
                Continue
              </button>
              <button className={`${styles["btn"]} ${styles["btn-secondary"]}`}>
                <i className="fas fa-book"></i>
                Materials
              </button>
            </div>
          </div>
        </div>


        {/* <!-- Batch Card 2 - Professional Style --> */}
        <div className={styles["batch-card"]}>
          <div className={styles["batch-header"]}>
            <span className={styles["batch-category"]}>Data Science</span>
            <h3 className={styles["batch-title"]}>Python Data Analysis</h3>
            <div className={styles["batch-instructor"]}>
              <i className="fas fa-user-tie"></i>
              <span>Instructor: Sarah Johnson</span>
            </div>
            <div className={`${styles["status-indicator"]} ${styles["status-live"]}`}>
              <div className={styles["status-dot"]}></div>
              Live Now
            </div>
          </div>
          
          <div className={styles["batch-content"]}>
            <div className={styles["batch-meta"]}>
              <div className={styles["meta-item"]}>
                <div className={styles["meta-label"]}>Students</div>
                <div className={styles["meta-value"]}>18</div>
              </div>
              <div className={styles["meta-item"]}>
                <div className={styles["meta-label"]}>Duration</div>
                <div className={styles["meta-value"]}>8 Weeks</div>
              </div>
              <div className={styles["meta-item"]}>
                <div className={styles["meta-label"]}>Sessions</div>
                <div className={styles["meta-value"]}>24</div>
              </div>
            </div>


            <div className={styles["batch-schedule"]}>
              <div className={styles["schedule-item"]}>
                <div className={styles["schedule-icon"]}>
                  <i className="fas fa-calendar"></i>
                </div>
                <div className={styles["schedule-info"]}>
                  <div className={styles["schedule-label"]}>Days</div>
                  <div className={styles["schedule-value"]}>Tue, Thu</div>
                </div>
              </div>
              <div className={styles["schedule-item"]}>
                <div className={styles["schedule-icon"]}>
                  <i className="fas fa-clock"></i>
                </div>
                <div className={styles["schedule-info"]}>
                  <div className={styles["schedule-label"]}>Time</div>
                  <div className={styles["schedule-value"]}>14:00 - 16:00</div>
                </div>
              </div>
            </div>


            <div className={styles["batch-progress"]}>
              <div className={styles["progress-header"]}>
                <span className={styles["progress-label"]}>Your Progress</span>
                <span className={styles["progress-percentage"]}>40%</span>
              </div>
              <div className={styles["progress-bar"]}>
                <div className={styles["progress-fill"]} style={{width: "40%"}}></div>
              </div>
            </div>


            <div className={styles["batch-actions"]}>
              <button className={`${styles["btn"]} ${styles["btn-live"]}`}>
                <i className="fas fa-broadcast-tower"></i>
                Join Live
              </button>
              <button className={`${styles["btn"]} ${styles["btn-secondary"]}`}>
                <i className="fas fa-download"></i>
                Resources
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

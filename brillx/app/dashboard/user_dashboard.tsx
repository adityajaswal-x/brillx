'use client'

// import { currentUser } from "@clerk/nextjs/server";
import { useAuth, SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import styles from "./dashboard.module.css";


export default function UserDashboard() {
    const { isLoaded, userId, getToken } = useAuth();
    const [report, setReport] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchReport = async () => {
        try {
            const token = await getToken(); // Clerk session JWT
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/report`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                // Include authorization token if needed
                "Authorization": `Bearer ${token}`,
            },
            });

            if (!res.ok) {
            throw new Error(`Error: ${res.status}`);
            }

            const data = await res.json();
            setReport(data.report);
            console.log(data)
        } catch (err) {
            console.error(err);
            // setError(err.message);
        } finally {
            setLoading(false);
        }
        };

        fetchReport();
    }, []);

  if (!isLoaded) return <div>Loading...</div>;
  if (loading) return <p>Loading report...</p>;
    if (error) return <p>Error: {error}</p>;

  return (
    <>
      {/* <DashNav /> */}
      <div className="main-content" id="mainContent">
        {/* <h2>Dashboard</h2>
        <p>Welcome, {user.firstName ?? user.username ?? user.emailAddresses[0]?.emailAddress}</p> */}
        {/* Pass the userId to the client component to include in the POST */}
        {/* <ClientForm userId={user.id} /> */}
        
        {/* Banner */}
        <div className={styles["dashboard-banner"]}>
          <div className={styles["banner-content"]}>
              <h1>Welcome to Your Learning Dashboard</h1>
              <p>Track your progress, access courses, and manage your learning journey</p>
              <button className={styles["banner-btn"]}>Explore Features</button>
          </div>
        </div>

        <div className={styles["content-header"]}>
          <h1>Dashboard</h1>
          {/* <p>Welcome back {user.firstName ?? user.username ?? user.emailAddresses[0]?.emailAddress}! Here's what's happening with your learning today.</p> */}
          <p>Welcome back! Here's what's happening with your learning today.</p>
        </div>
        
        {/* Stats-Section */}
        <div className={styles["stats-container"]}>
            <div className={styles["stat-card"]}>
                <div className={styles["stat-header"]}>
                    <div className={styles["stat-title"]}>Enrolled Courses</div>
                    <div className={styles["stat-icon"]} style={{backgroundColor: "#3a86ff"}} >
                        <i className="fas fa-book-open"></i>
                    </div>
                </div>
                <div className={styles["stat-value"]}>{report ? (report.total_course):(0)}</div>
                {/* <div className={styles["stat-change positive"]}>
                    <i className="fas fa-arrow-up"></i>
                    <span>2 new this month</span>
                </div> */}
            </div>

            <div className={styles["stat-card"]}>
                <div className={styles["stat-header"]}>
                    <div className={styles["stat-title"]}>Test Taken</div>
                    <div className={styles["stat-icon"]} style={{backgroundColor: "#8338ec"}}>
                        <i className="fas fa-tasks"></i>
                    </div>
                </div>
                <div className={styles["stat-value"]}>{report ? (report.total_tests):(0)}</div>
                {/* <div className={`${styles["stat-change"]} negative`}>
                    <i className="fas fa-clock"></i>
                    <span>Next: 2 days</span>
                </div> */}
            </div>

            <div className={styles["stat-card"]}>
                <div className={styles["stat-header"]}>
                    <div className={styles["stat-title"]}>Test Score</div>
                    <div className={styles["stat-icon"]} style={{backgroundColor: "#ff006e"}}>
                        <i className="fas fa-chart-line"></i>
                    </div>
                </div>
                <div className={styles["stat-value"]}>{report ? (report.avg_tests):(0)}%</div>
                {/* <div className={`${styles["stat-change"]} positive`}>
                    <i className="fas fa-arrow-up"></i>
                    <span>5% from last week</span>
                </div> */}
                
            </div>

            {/* <div className={styles["stat-card"]}>
                <div className={styles["stat-header"]}>
                    <div className={styles["stat-title"]}>Quiz Taken</div>
                    <div className={styles["stat-icon"]} style={{backgroundColor: "#8338ec"}}>
                        <i className="fas fa-tasks"></i>
                    </div>
                </div>
                <div className={styles["stat-value"]}>{report ? (report.quiz_taken):(0)}</div>
                
            </div> */}

            <div className={styles["stat-card"]}>
                <div className={styles["stat-header"]}>
                    <div className={styles["stat-title"]}>Quiz Score</div>
                    <div className={styles["stat-icon"]} style={{backgroundColor: "#ff006e"}}>
                        <i className="fas fa-chart-line"></i>
                    </div>
                </div>
                <div className={styles["stat-value"]}>{report ? (report.quiz_avg):(0)}%</div>
                {/* <div className={`${styles["stat-change"]} positive`}>
                    <i className="fas fa-arrow-up"></i>
                    <span>5% from last week</span>
                </div> */}
                
            </div>

            {/* <div className={styles["stat-card"]}>
                <div className={styles["stat-header"]}>
                    <div className={styles["stat-title"]}>Hours Studied</div>
                    <div className={styles["stat-icon"]} style={{backgroundColor: "#fb5607"}}>
                        <i className="fas fa-clock"></i>
                    </div>
                </div>
                <div className={styles["stat-value"]}>24.5</div>
                
            </div> */}
        </div>

        {/* <!-- Featured Courses Section --> */}
        <div className={styles["section-header"]}>
            <h2>Featured Courses</h2>
            <div className={styles["view-all-dropdown"]}>
                <select className={styles["view-all-select"]}>
                    <option>View All</option>
                    <option>My Courses</option>
                    <option>Recommended</option>
                    <option>Popular</option>
                </select>
            </div>
        </div>

        <div className={styles["courses-grid"]}>
            <div className={styles["course-card"]}>
                <div className={styles["course-logo"]}>
                    <i className="fas fa-code"></i>
                </div>
                <div className={styles["course-info"]}>
                    <h3>Web Development</h3>
                    <p>HTML, CSS, JavaScript</p>
                    <div className={styles["progress-bar"]}>
                        <div className={styles["progress-fill"]} style={{width: '65%'}}></div>
                    </div>
                    <span className={styles["progress-text"]}>65% Complete</span>
                </div>
            </div>

            <div className={styles["course-card"]}>
                <div className={styles["course-logo"]}>
                    <i className="fas fa-database"></i>
                </div>
                <div className={styles["course-info"]}>
                    <h3>Data Science</h3>
                    <p>Python, ML, Analytics</p>
                    <div className={styles["progress-bar"]}>
                        <div className={styles["progress-fill"]} style={{width: '40%'}}></div>
                    </div>
                    <span className={styles["progress-text"]}>40% Complete</span>
                </div>
            </div>

            <div className={styles["course-card"]}>
                <div className={styles["course-logo"]}>
                    <i className="fas fa-paint-brush"></i>
                </div>
                <div className={styles["course-info"]}>
                    <h3>UI/UX Design</h3>
                    <p>Figma, Prototyping</p>
                    <div className={styles["progress-bar"]}>
                        <div className={styles["progress-fill"]} style={{width: '80%'}}></div>
                    </div>
                    <span className={styles["progress-text"]}>80% Complete</span>
                </div>
            </div>

            <div className={styles["course-card"]}>
                <div className={styles["course-logo"]}>
                    <i className="fas fa-mobile-alt"></i>
                </div>
                <div className={styles["course-info"]}>
                    <h3>Mobile Development</h3>
                    <p>React Native, Flutter</p>
                    <div className={styles["progress-bar"]}>
                        <div className={styles["progress-fill"]} style={{width: '25%'}}></div>
                    </div>
                    <span className={styles["progress-text"]}>25% Complete</span>
                </div>
            </div>
        </div>
        
        {/* <!-- Batches & Courses Section --> */}
        <div className={styles["section-header"]}>
            <h2>My Learning Schedule</h2>
            <div className={styles["view-all-dropdown"]}>
                <select className={styles["view-all-select"]}>
                    <option>This Week</option>
                    <option>Next Week</option>
                    <option>This Month</option>
                </select>
            </div>
        </div>

        <div className={styles["learning-schedule"]}>
            {/* <!-- Left: Batches Assigned to Me --> */}
            <div className={styles["batches-section"]}>
                <h3>Batches Assigned to Me</h3>
                <div className={styles["batches-container"]}>
                    <div className={styles["batch-card"]}>
                        <div className={styles["batch-header"]}>
                            <div className={styles["batch-logo"]}>
                                <i className="fas fa-laptop-code"></i>
                            </div>
                            <div className={styles["batch-info"]}>
                                <h4>Web Dev - Batch A</h4>
                                <p>Mon, Wed, Fri • 10:00 AM</p>
                            </div>
                        </div>
                        <div className={styles["batch-progress"]}>
                            <span>Next: Tomorrow</span>
                            <button className={styles["join-btn"]}>Join className</button>
                        </div>
                    </div>

                    <div className={styles["batch-card"]}>
                        <div className={styles["batch-header"]}>
                            <div className={styles["batch-logo"]}>
                                <i className="fas fa-chart-bar"></i>
                            </div>
                            <div className={styles["batch-info"]}>
                                <h4>Data Science - Batch B</h4>
                                <p>Tue, Thu • 2:00 PM</p>
                            </div>
                        </div>
                        <div className={styles["batch-progress"]}>
                            <span>Live Now</span>
                            <button className="join-btn live">Join Now</button>
                        </div>
                    </div>

                    <div className={styles["batch-card"]}>
                        <div className={styles["batch-header"]}>
                            <div className={styles["batch-logo"]}>
                                <i className="fas fa-palette"></i>
                            </div>
                            <div className={styles["batch-info"]}>
                                <h4>UI/UX - Batch C</h4>
                                <p>Mon, Thu • 4:00 PM</p>
                            </div>
                        </div>
                        <div className={styles["batch-progress"]}>
                            <span>Starts in 2 days</span>
                            <button className={styles["join-btn"]}>View Materials</button>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* <!-- Right: Courses I'm Assigned --> */}
            <div className={styles["assigned-courses"]}>
                <h3>My Assigned Courses</h3>
                <div className={styles["courses-list"]}>
                    <div className={styles["assigned-course"]}>
                        <div className={styles["course-icon"]}>
                            <i className="fas fa-code"></i>
                        </div>
                        <div className={styles["course-details"]}>
                            <h4>Advanced JavaScript</h4>
                            <p>Dr. Sarah Johnson</p>
                            <div className={styles["course-meta"]}>
                                <span className={styles["lessons"]}>12 Lessons</span>
                                <span className={styles["duration"]}>8 Weeks</span>
                            </div>
                        </div>
                        <div className={styles["course-status"]}>
                            <span className={styles["status in-progress"]}>In Progress</span>
                        </div>
                    </div>

                    <div className={styles["assigned-course"]}>
                        <div className={styles["course-icon"]}>
                            <i className={"fas fa-database"}></i>
                        </div>
                        <div className={styles["course-details"]}>
                            <h4>Machine Learning Basics</h4>
                            <p>Prof. Mike Chen</p>
                            <div className={styles["course-meta"]}>
                                <span className={styles["lessons"]}>8 Lessons</span>
                                <span className={styles["duration"]}>6 Weeks</span>
                            </div>
                        </div>
                        <div className={styles["course-status"]}>
                            <span className={styles["status completed"]}>Completed</span>
                        </div>
                    </div>

                    <div className={styles["assigned-course"]}>
                        <div className={styles["course-icon"]}>
                            <i className="fas fa-mobile-alt"></i>
                        </div>
                        <div className={styles["course-details"]}>
                            <h4>React Native Development</h4>
                            <p>Alex Rodriguez</p>
                            <div className={styles["course-meta"]}>
                                <span className={styles["lessons"]}>15 Lessons</span>
                                <span className={styles["duration"]}>10 Weeks</span>
                            </div>
                        </div>
                        <div className={styles["course-status"]}>
                            <span className={styles["status not-started"]}>Not Started</span>
                        </div>
                    </div>

                    <div className={styles["assigned-course"]}>
                        <div className={styles["course-icon"]}>
                            <i className="fas fa-cloud"></i>
                        </div>
                        <div className={styles["course-details"]}>
                            <h4>Cloud Computing</h4>
                            <p>Dr. Emily Watson</p>
                            <div className={styles["course-meta"]}>
                                <span className={styles["lessons"]}>10 Lessons</span>
                                <span className={styles["duration"]}>7 Weeks</span>
                            </div>
                        </div>
                        <div className={styles["course-status"]}>
                            <span className={styles["status in-progress"]}>In Progress</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>


      </div>
    </>
  );
}

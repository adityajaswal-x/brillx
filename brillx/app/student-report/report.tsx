"use client";

import { useState, useEffect } from 'react';

import { useAuth, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import DashNav from "@/components/DashNav";
import styles from "./studentreport.module.css";

export default function Report() {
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

    const saveReportAsTxt = () => {
        if (!report) return;
    
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
    
        const link = document.createElement("a");
        link.href = url;
        link.download = "report.txt";
        link.click();
    
        URL.revokeObjectURL(url);
      };

  if (!isLoaded) return <div>Loading...</div>;
  if (loading) return <p>Loading report...</p>;
    if (error) return <p>Error: {error}</p>;



  const showAllCourses = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    // alert("Button clicked!");
  };

  const showDetailedAnalytics = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    // alert("Button clicked!");
  };



  return (
    <>
      <div className="main-content" id="mainContent">
        <div className={styles["page-header"]}>
        <h1 className={styles["page-title"]}>Student Report</h1>
        <div className={styles["page-actions"]}>
            <button className={`${styles["btn"]} ${styles["btn-outline"]}`} onClick={() => window.location.reload()}>
            <i className="fas fa-sync-alt"></i> Refresh
            </button>
            <button className={`${styles["btn"]} ${styles["btn-primary"]}`} onClick={saveReportAsTxt}>
            <i className="fas fa-download"></i> Generate Report
            </button>
        </div>
        </div>


        <div className={styles["content-grid"]}>
        {/* <!-- Overall Progress Card --> */}
        <div className={styles["card"]}>
            <div className={styles["card-header"]}>
            <h2 className={styles["card-title"]}>Overall Progress</h2>
            <div className={`${styles["card-icon"]} ${styles["blue"]}`}>
                <i className="fas fa-chart-line"></i>
            </div>
            </div>
            <div className={styles["stat-value"]}>{report ? (report.overall_progress):(0)}%</div>
            <div className={styles["stat-label"]}>Completion Rate</div>
            <div className={styles["progress-container"]}>
            <div className={styles["progress-bar"]}>
                <div className={`${styles["progress-fill"]} ${styles["blue"]}`} style={{width: `${report ? (report.overall_progress):(0)}%`}}></div>
            </div>
            <div className={styles["progress-text"]}>
                <span>0%</span>
                <span>100%</span>
            </div>
            </div>
        </div>


        {/* <!-- Courses Completed Card --> */}
        <div className={styles["card"]}>
            <div className={styles["card-header"]}>
            <h2 className={styles["card-title"]}>Courses Completed</h2>
            <div className={`${styles["card-icon"]} ${styles["green"]}`}>
                <i className="fas fa-check-circle"></i>
            </div>
            </div>
            <div className={styles["stat-value"]}>{report ? (report.course_complete):(0)}/{report ? (report.total_course):(0)}</div>
            <div className={styles["stat-label"]}>Total Courses</div>
            <div className={styles["progress-container"]}>
            <div className={styles["progress-bar"]}>
                <div className={`${styles["progress-fill"]} ${styles["green"]}`} style={{width: `${report ? ((report.course_complete/report.total_course)*100):(0)}%`}}></div>
            </div>
            <div className={styles["progress-text"]}>
                <span>0</span>
                <span>16</span>
            </div>
            </div>
        </div>


        {/* <!-- Average Quiz Score Card --> */}
        <div className={styles["card"]}>
            <div className={styles["card-header"]}>
            <h2 className={styles["card-title"]}>Average Quiz Score</h2>
            <div className={`${styles["card-icon"]} ${styles["orange"]}`}>
                <i className="fas fa-book"></i>
            </div>
            </div>
            <div className={styles["stat-value"]}>{report ? (report.quiz_avg):(0)}%</div>
            <div className={styles["stat-label"]}>Across All Subjects</div>
            <div className={styles["progress-container"]}>
            <div className={styles["progress-bar"]}>
                <div className={`${styles["progress-fill"]} ${styles["orange"]}`} style={{width: `${report ? (report.quiz_avg):(0)}%`}}></div>
            </div>
            <div className={styles["progress-text"]}>
                <span>0%</span>
                <span>100%</span>
            </div>
            </div>
        </div>

        <div className={styles["card"]}>
            <div className={styles["card-header"]}>
            <h2 className={styles["card-title"]}>Quiz Taken</h2>
            <div className={`${styles["card-icon"]} ${styles["purple"]}`}>
                <i className="fas fa-star"></i>
            </div>
            </div>
            <div className={styles["stat-value"]}>{report ? (report.quiz_taken):(0)}</div>
            <div className={styles["stat-label"]}>Across All Subjects</div>
            <div className={styles["progress-container"]}>
            <div className={styles["progress-bar"]}>
                <div className={`${styles["progress-fill"]} ${styles["purple"]}`} style={{width: `100%`}}></div>
            </div>
            {/* <div className={styles["progress-text"]}>
                <span>0%</span>
                <span>100%</span>
            </div> */}
            </div>
        </div>


        {/* <!-- Average Test Score Card --> */}
        <div className={styles["card"]}>
            <div className={styles["card-header"]}>
            <h2 className={styles["card-title"]}>Average Test Score</h2>
            <div className={`${styles["card-icon"]} ${styles["red"]}`}>
                <i className="fas fa-book"></i>
            </div>
            </div>
            <div className={styles["stat-value"]}>{report ? (report.avg_tests):(0)}%</div>
            <div className={styles["stat-label"]}>Across All Subjects</div>
            <div className={styles["progress-container"]}>
            <div className={styles["progress-bar"]}>
                <div className={`${styles["progress-fill"]} ${styles["red"]}`} style={{width: `${report ? (report.avg_tests):(0)}%`}}></div>
            </div>
            <div className={styles["progress-text"]}>
                <span>0%</span>
                <span>100%</span>
            </div>
            </div>
        </div>

        <div className={styles["card"]}>
            <div className={styles["card-header"]}>
            <h2 className={styles["card-title"]}>Test Taken</h2>
            <div className={`${styles["card-icon"]} ${styles["red"]}`}>
                <i className="fas fa-star"></i>
            </div>
            </div>
            <div className={styles["stat-value"]}>{report ? (report.total_tests):(0)}</div>
            <div className={styles["stat-label"]}>Across All Subjects</div>
            <div className={styles["progress-container"]}>
            <div className={styles["progress-bar"]}>
                <div className={`${styles["progress-fill"]} ${styles["red"]}`} style={{width: `100%`}}></div>
            </div>
            {/* <div className={styles["progress-text"]}>
                <span>0%</span>
                <span>100%</span>
            </div> */}
            </div>
        </div>


        


        {/* <!-- Study Hours Card --> */}
        {/* <div className={styles["card"]}>
            <div className={styles["card-header"]}>
            <h2 className={styles["card-title"]}>Study Hours</h2>
            <div className={`${styles["card-icon"]} ${styles["purple"]}`}>
                <i className="fas fa-clock"></i>
            </div>
            </div>
            <div className={styles["stat-value"]}>{report ? (report.study_hour):(0)}</div>
            <div className={styles["stat-label"]}>This Month</div>
            <div className={styles["progress-container"]}>
            <div className={styles["progress-bar"]}>
                <div className={`${styles["progress-fill"]} ${styles["purple"]}`} style={{width: `${report ? (report.study_hour):(0)}%`}}></div>
            </div>
            <div className={styles["progress-text"]}>
                <span>0h</span>
                <span>200h</span>
            </div>
            </div>
        </div>
         */}
        </div>

        {/* <!-- Performance Chart --> */}
        <div className={styles["card"]}>
        <div className={styles["card-header"]}>
            <h2 className={styles["card-title"]}>Performance Overview</h2>
            <button className={`${styles["btn"]} ${styles["btn-outline"]}`} onClick={showDetailedAnalytics}>
            <i className="fas fa-chart-bar"></i> View Details
            </button>
        </div>
        <div className={styles["chart-container"]}>
            <div className={styles["chart-placeholder"]}>
            <i className="fas fa-chart-bar" style={{fontSize: "48px", marginRight: "15px"}}></i>
            <span>Performance chart will be displayed here</span>
            </div>
        </div>
        </div>


        {/* <!-- Course Progress Table --> */}
        <div className={styles["table-container"]}>
        <div className={styles["table-header"]}>
            <h2 className={styles["table-title"]}>Course Progress</h2>
            <button className={`${styles["btn"]} ${styles["btn-outline"]}`} onClick={showAllCourses}>
            <i className="fas fa-list"></i> View All Courses
            </button>
        </div>
        <table>
            <thead>
            <tr>
                <th>Course Name</th>
                <th>Progress</th>
                <th>Last Activity</th>
                <th>Status</th>
                <th>Score</th>
            </tr>
            </thead>
            <tbody>
            <tr>
                <td>Mathematics</td>
                <td>
                <div className={styles["progress-bar"]}>
                    <div className={`${styles["progress-fill"]} ${styles["blue"]}`} style={{width: "92%"}}></div>
                </div>
                </td>
                <td>2 days ago</td>
                <td><span className={`${styles["status"]} ${styles["completed"]}`}>Completed</span></td>
                <td>94%</td>
            </tr>
            <tr>
                <td>Science</td>
                <td>
                <div className={styles["progress-bar"]}>
                    <div className={`${styles["progress-fill"]} ${styles["blue"]}`} style={{width: "85%"}}></div>
                </div>
                </td>
                <td>1 day ago</td>
                <td><span className={`${styles["status"]} ${styles["in-progress"]}`}>In Progress</span></td>
                <td>88%</td>
            </tr>
            <tr>
                <td>English Literature</td>
                <td>
                <div className={styles["progress-bar"]}>
                    <div className={`${styles["progress-fill"]} ${styles["blue"]}`} style={{width: "76%"}}></div>
                </div>
                </td>
                <td>5 hours ago</td>
                <td><span className={`${styles["status"]} ${styles["in-progress"]}`}>In Progress</span></td>
                <td>82%</td>
            </tr>
            <tr>
                <td>History</td>
                <td>
                <div className={styles["progress-bar"]}>
                    <div className={`${styles["progress-fill"]} ${styles["blue"]}`} style={{width: "65%"}}></div>
                </div>
                </td>
                <td>3 days ago</td>
                <td><span className={`${styles["status"]} ${styles["in-progress"]}`}>In Progress</span></td>
                <td>79%</td>
            </tr>
            <tr>
                <td>Computer Science</td>
                <td>
                <div className={styles["progress-bar"]}>
                    <div className={`${styles["progress-fill"]} ${styles["blue"]}`} style={{width: "45%"}}></div>
                </div>
                </td>
                <td>1 week ago</td>
                <td><span className={`${styles["status"]} ${styles["in-progress"]}`}>In Progress</span></td>
                <td>91%</td>
            </tr>
            </tbody>
        </table>
        </div>


      </div>

    </>
  );
}

"use client";

import { useState, useEffect } from 'react';
import { SignedIn, SignedOut, UserButton, useAuth } from "@clerk/nextjs";
import { useRouter } from 'next/navigation';
import styles from "./test.module.css";

// Type definitions
interface Test {
  _id: string;
  test_id: string;
  title: string;
  course: string;
  description: string;
  duration: number;
  questions_count: number;
  total_marks: number;
  status: 'available' | 'completed' | 'disabled';
}

export default function TestPage() {
  const { isLoaded, userId, getToken } = useAuth();
  const router = useRouter();
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completedTestList, setCompletedTestList] = useState<string[]>([]);

  useEffect(() => {
    // Clear any existing test data from localStorage
    localStorage.removeItem('html-professional-test-completed');
    localStorage.removeItem('html-professional-test-score');
    localStorage.removeItem('html-professional-test-answers');
    localStorage.removeItem('html-professional-test-time');
    localStorage.removeItem('html-professional-test-date');
    localStorage.removeItem('currentTestData');
    localStorage.removeItem('testInProgress');

    // Fetch tests when component mounts and user is authenticated
    if (isLoaded && userId) {
        fetchCompleteTests();
      fetchTests();
    }
  }, [isLoaded, userId]);

  const fetchCompleteTests = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      
      const response = await fetch('http://localhost:8000/api/get-completed-test-list', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        // throw new Error('Failed to fetch tests');
      }

      const data = await response.json();
      setCompletedTestList(data.completed_tests || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching tests:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTests = async () => {
    try {
      setLoading(true);
      const token = await getToken();
      
      const response = await fetch('http://localhost:8000/api/tests', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch tests');
      }

      const data = await response.json();
      setTests(data.tests || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching tests:', err);
    } finally {
      setLoading(false);
    }
  };

  const startTest = (testId: string) => {
    console.log('Starting test:', testId);
    router.push(`/test/${testId}`);
  };

  const viewTestInstructions = (testId: string) => {
    console.log('Viewing instructions for test:', testId);
    router.push(`/test/${testId}/instructions`);
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'available':
        return styles['status-available'];
      case 'completed':
        return styles['status-completed'];
      case 'disabled':
        return styles['status-disabled'];
      default:
        return '';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'available':
        return 'Available';
      case 'completed':
        return 'Completed';
      case 'disabled':
        return 'Coming Soon';
      default:
        return status;
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className={styles["main-content"]}>
        <div className={styles["page-header"]}>
          <h2>Loading...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className={styles["main-content"]} id="mainContent">
      <div className={`${styles["page"]} ${styles["active"]}`} id="tests-dashboard">
        <div className={styles["page-header"]}>
          <h2>Assessment Center</h2>
          <p>Test your knowledge with professional assessments</p>
        </div>

        {error && (
          <div className={styles["error-message"]}>
            <p>Error: {error}</p>
            <button onClick={fetchTests}>Retry</button>
          </div>
        )}

        <div className={styles["tests-grid"]} id="tests-grid">
          {tests.map((test) => (
            <div
              key={test.test_id}
              className={`${styles["test-card"]} ${styles[test.status]}`}
              data-test-id={test.test_id}
            >
              <div className={styles["test-header"]}>
                <div>
                  <h3 className={styles["test-title"]}>{test.title}</h3>
                  <p className={styles["test-course"]}>{test.course}</p>
                </div>
                <span className={`${styles["test-status"]} ${getStatusClass(test.status)}`}>
                  {getStatusLabel(test.status)}
                </span>
              </div>
              <p className={styles["test-description"]}>{test.description}</p>
              <div className={styles["test-meta"]}>
                <div className={styles["test-duration"]}>
                  <i className="far fa-clock"></i>
                  <span>{test.duration} minutes</span>
                </div>
                <div className={styles["test-questions"]}>{test.questions_count} Questions</div>
                <div className={styles["test-marks"]}>{test.total_marks} Marks</div>
              </div>
              <div className={styles["test-actions"]}>
                {test.status === 'available' && (
                  <>
                    <button
                      className={styles["btn"]}
                      onClick={() => startTest(test.test_id)}
                    >
                      <i className="fas fa-play"></i>
                      {completedTestList.includes(test.test_id) ? "Show Result" : "Start Assessment"}
                    </button>
                    {/* <button
                      className={`${styles["btn"]} ${styles["btn-outline"]}`}
                      onClick={() => viewTestInstructions(test.test_id)}
                      disabled
                    >
                      <i className="fas fa-info-circle"></i>
                      Instructions
                    </button> */}
                  </>
                )}
                {test.status === 'disabled' && (
                  <button className={`${styles["btn"]} ${styles["btn-secondary"]}`} disabled>
                    <i className="fas fa-lock"></i>
                    Available Soon
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

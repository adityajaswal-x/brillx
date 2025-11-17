"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import styles from './test.module.css';

interface Question {
  question: string;
  options: string[];
  correct_answer?: string;
}

interface TestData {
  test_id: string;
  title: string;
  description: string;
  duration: number;
  questions: Question[];
  total_marks: number;
}


interface ScoreData {
    _id: string;
    c_id: string;
    test_id: string;
    correct_answers: number;
    total_questions: number;
    score_percentage: number;
    submitted_at: string;
  }

export default function TestPage() {
  const params = useParams();
  const router = useRouter();
  const { isLoaded, userId, getToken } = useAuth();
  const [testData, setTestData] = useState<TestData | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [haveScore, setHaveScore] = useState(false);
  
  const testId = params.test_id as string;
  
  const [scoreData, setScoreData] = useState<ScoreData | null>(null);

  useEffect(() => {
    if (isLoaded && userId) {
      fetchTestScoreData();
      if(!haveScore) fetchTestData();
    }
  }, [isLoaded, userId, testId]);

  const fetchTestScoreData = async () => {
    try {
      const token = await getToken();
      const response = await fetch(`http://localhost:8000/api/get-test-score/${testId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok){
        setHaveScore(true)
      }
      else{
        return;
      }

      const data = await response.json();
      setScoreData(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching test:', error);
      router.push('/tests');
    }
  };

  const fetchTestData = async () => {
    try {
      const token = await getToken();
      const response = await fetch(`http://localhost:8000/api/test/${testId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) throw new Error('Failed to fetch test');

      const data = await response.json();
      setTestData(data);
      setTimeRemaining(data.duration * 60); // Convert minutes to seconds
      setLoading(false);
    } catch (error) {
      console.error('Error fetching test:', error);
      router.push('/tests');
    }
  };

  const handleAnswerSelect = (questionIndex: number, answer: string) => {
    setAnswers({
      ...answers,
      [`question_${questionIndex}`]: answer,
    });
  };

  const handleSubmit = async () => {
    try {
      const token = await getToken();
      const response = await fetch(`http://localhost:8000/api/test/${testId}/submit`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(answers),
      });

      if (!response.ok) throw new Error('Failed to submit test');

      const results = await response.json();
      router.push(`/test/${testId}/results?score=${results.score_percentage}`);
    } catch (error) {
      console.error('Error submitting test:', error);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading test...</div>;
  }

  if (!testData) {
    return <div className={styles.error}>Test not found</div>;
  }

  return (
    haveScore ? (
        <>
        <div className={styles.testContainer}>
        <div className={styles.testHeader}>
            <h1>Test Results</h1>
            <div className={styles.timestamp}>
            Submitted: {scoreData?.submitted_at ? new Date(scoreData.submitted_at).toLocaleString() : 'N/A'}
            </div>
        </div>

        <div className={styles.questionContainer}>
            <h3>Score Details</h3>
            
            <div className={styles.scoreInfo}>
            <div className={styles.scoreItem}>
                <label>Test ID:</label>
                <span>{scoreData?.test_id}</span>
            </div>
            
            <div className={styles.scoreItem}>
                <label>Course ID:</label>
                <span>{scoreData?.c_id}</span>
            </div>
            
            <div className={styles.scoreItem}>
                <label>Correct Answers:</label>
                <span>{scoreData?.correct_answers}</span>
            </div>
            
            <div className={styles.scoreItem}>
                <label>Total Questions:</label>
                <span>{scoreData?.total_questions}</span>
            </div>
            
            <div className={styles.scoreItem}>
                <label>Score Percentage:</label>
                <span>{scoreData?.score_percentage}%</span>
            </div>
            </div>
        </div>

        <div className={styles.navigation}>
            <button onClick={() => window.history.back()}>
            Back
            </button>
        </div>
        </div>

        </>
    ) : (<div className={styles.testContainer}>
      <div className={styles.testHeader}>
        <h1>{testData.title}</h1>
        <div className={styles.timer}>
          Time: {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
        </div>
      </div>

      <div className={styles.questionContainer}>
        <h3>Question {currentQuestion + 1} of {testData.questions.length}</h3>
        <p>{testData.questions[currentQuestion]?.question}</p>

        <div className={styles.options}>
          {testData.questions[currentQuestion]?.options.map((option, idx) => (
            <label key={idx} className={styles.option}>
              <input
                type="radio"
                name={`question_${currentQuestion}`}
                value={option}
                checked={answers[`question_${currentQuestion}`] === option}
                onChange={() => handleAnswerSelect(currentQuestion, option)}
              />
              {option}
            </label>
          ))}
        </div>
      </div>

      <div className={styles.navigation}>
        <button
          onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
          disabled={currentQuestion === 0}
        >
          Previous
        </button>
        
        {currentQuestion < testData.questions.length - 1 ? (
          <button onClick={() => setCurrentQuestion(currentQuestion + 1)}>
            Next
          </button>
        ) : (
          <button onClick={handleSubmit} className={styles.submitBtn}>
            Submit Test
          </button>
        )}
      </div>
    </div>)
  );
}

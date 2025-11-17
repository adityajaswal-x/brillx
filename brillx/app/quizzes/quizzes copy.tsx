"use client";

import React, { useState, useEffect, useRef } from "react";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import img from 'next/image';
import styles from "./quizzes.module.css";
import FilterButtons from '@/components/FilterButton';
import { marked } from "marked";


const API_BASE_URL = 'http://localhost:7777';

interface Question {
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  answer: 'A' | 'B' | 'C' | 'D';
}

type PageView = 'start' | 'quiz' | 'results';

// Configure marked.js options
marked.setOptions({
  breaks: true,
  gfm: true,
  headerIds: true,
  mangle: false
} as any);

const beautifyAnalysis = (text: string): string => {
  let s = text;

  s = s.replace(/\s*---+\s*/g, '\n\n---\n\n');
  s = s.replace(/(\n{0,2})###\s/g, '\n\n### ');
  s = s.replace(/(\n{0,2})##\s/g, '\n\n## ');
  s = s.replace(/(\n{0,2})#\s/g, '\n\n# ');
  s = s.replace(/([^\n])\s+-\s/g, '$1\n- ');
  s = s.replace(/([^\n])\s+(\d+)\.\s/g, '$1\n$2. ');
  s = s.replace(/([^\n])\n(?!\n)(?=[A-Z0-9>"`*_#-])/g, '$1\n\n');
  s = s.replace(
    /(^|\n)\s*(Correct answer:|Why it's right:|Common misconception:|What to study:|Correction:)/gi,
    '$1**$2**'
  );
  s = s.replace(/([^\n])\n(\|.+\|)/g, '$1\n\n$2');
  s = s.replace(/(\|.+\|)\n([^\|\n])/g, '$1\n\n$2');

  return s.trim() + '\n';
};


export default function QuizzesPage() {
    
    const [currentView, setCurrentView] = useState<PageView>('start');
    const [topic, setTopic] = useState('');
    const [numQuestions, setNumQuestions] = useState(10);
    const [questions, setQuestions] = useState<Question[]>([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userAnswers, setUserAnswers] = useState<(string | null)[]>([]);
    const [quizTopic, setQuizTopic] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [analysis, setAnalysis] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const analysisRef = useRef<HTMLDivElement>(null);

    const generateQuiz = async () => {
        const trimmedTopic = topic.trim();
        
        if (!trimmedTopic) {
        alert('Please enter a quiz topic!');
        return;
        }

        setIsGenerating(true);

        try {
        const response = await fetch(`${API_BASE_URL}/api/quiz/generate`, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json'
            },
            body: JSON.stringify({
            topic: trimmedTopic,
            num_questions: numQuestions
            })
        });

        if (!response.ok) {
            throw new Error('Failed to generate quiz');
        }

        const data = await response.json();
        setQuestions(data.questions);
        setQuizTopic(trimmedTopic);
        setUserAnswers(new Array(data.questions.length).fill(null));
        setCurrentQuestionIndex(0);
        setCurrentView('quiz');
        } catch (error) {
        console.error('Error:', error);
        alert('Failed to generate quiz. Please try again.');
        } finally {
        setIsGenerating(false);
        }
    };

    const selectOption = (letter: string) => {
        const newAnswers = [...userAnswers];
        newAnswers[currentQuestionIndex] = letter;
        setUserAnswers(newAnswers);
    };

    const nextQuestion = () => {
        if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
        } else {
        showResults();
        }
    };

    const previousQuestion = () => {
        if (currentQuestionIndex > 0) {
        setCurrentQuestionIndex(currentQuestionIndex - 1);
        }
    };

    const showResults = async () => {
        setCurrentView('results');
        setIsAnalyzing(true);
        setAnalysis('');

        try {
        const response = await fetch(`${API_BASE_URL}/api/quiz/analyze`, {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json'
            },
            body: JSON.stringify({
            topic: quizTopic,
            questions: questions,
            user_answers: userAnswers
            })
        });

        const reader = response.body?.getReader();
        if (!reader) throw new Error('No reader available');

        const decoder = new TextDecoder();
        let analysisText = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value);
            analysisText += chunk;
            setAnalysis(analysisText);
            
            if (analysisRef.current) {
            analysisRef.current.scrollTop = analysisRef.current.scrollHeight;
            }
        }
        } catch (error) {
        console.error('Error:', error);
        setAnalysis('Failed to generate analysis. Please try again.');
        } finally {
        setIsAnalyzing(false);
        }
    };

    const restartQuiz = () => {
        setQuestions([]);
        setCurrentQuestionIndex(0);
        setUserAnswers([]);
        setQuizTopic('');
        setTopic('');
        setNumQuestions(10);
        setAnalysis('');
        setCurrentView('start');
    };

    const calculateScore = () => {
        let correctCount = 0;
        questions.forEach((q, i) => {
        if (userAnswers[i] === q.answer) {
            correctCount++;
        }
        });
        return { correctCount, percentage: Math.round((correctCount / questions.length) * 100) };
    };

    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    const currentQuestion = questions[currentQuestionIndex];


  return (
    <>
      <div className={styles["main-content"]}>
      <div className={styles["container"]}>
        {/* Start Page */}
        {currentView === 'start' && (
          <div className={styles['start-page']}>
            <h1>🎯 AI Quiz Generator</h1>
            <p>Generate custom quizzes on any topic with AI-powered questions</p>

            <div className={styles["form-group"]}>
              <label htmlFor="topicInput">Enter Quiz Topic:</label>
              <input
                type="text"
                id="topicInput"
                placeholder="e.g., JavaScript, World History, Biology..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && generateQuiz()}
              />
            </div>

            <div className={styles['form-group']}>
              <label htmlFor="numQuestions">Number of Questions:</label>
              <select
                id="numQuestions"
                value={numQuestions}
                onChange={(e) => setNumQuestions(parseInt(e.target.value))}
              >
                <option value="5">5 Questions</option>
                <option value="10">10 Questions</option>
                <option value="15">15 Questions</option>
                <option value="20">20 Questions</option>
                <option value="25">25 Questions</option>
                <option value="30">30 Questions</option>
              </select>
            </div>

            <button
              className={styles.btn}
              onClick={generateQuiz}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <i className={"fas fa-spinner fa-spin"}></i> Generating Quiz...
                </>
              ) : (
                <>
                  <i className={"fas fa-magic"}></i> Generate Quiz
                </>
              )}
            </button>
          </div>
        )}

        {/* Quiz Page */}
        {currentView === 'quiz' && currentQuestion && (
          <div className={`${styles['quiz-page']} active`}>
            <div className={styles['progress-bar']}>
              <div className={styles['progress-fill']} style={{ width: `${progress}%` }}></div>
            </div>
            <div className={styles['progress-text']}>
              Question {currentQuestionIndex + 1} of {questions.length}
            </div>

            <div className={styles['question-container']}>
              <div className={styles['question-text']}>{currentQuestion.question}</div>
              <div id="optionsContainer">
                {(['A', 'B', 'C', 'D'] as const).map((letter) => (
                  <div
                    key={letter}
                    className={`style.option ${userAnswers[currentQuestionIndex] === letter ? 'selected' : ''}`}
                    onClick={() => selectOption(letter)}
                  >
                    <div className={styles['option-label']}>{letter}</div>
                    <div className={styles['option-text']}>{currentQuestion.options[letter]}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles['btn-group']}>
              <button className={styles.btn} onClick={nextQuestion}>
                Next Question <i className={"fas fa-arrow-right"}></i>
              </button>
              <button className={`${styles.btn} ${styles.btnSecondary}`} onClick={previousQuestion}>
                <i className={"fas fa-arrow-left"}></i> Previous Question
              </button>
            </div>
          </div>
        )}

        {/* Results Page */}
        {currentView === 'results' && (
          <div className={`${styles['results-page']} active`}>
            <div className={styles.resultsHeader}>
              <h1>🎉 Quiz Complete!</h1>
              <div className={styles.scoreDisplay}>{calculateScore().percentage}%</div>
              <div className={styles.scoreDetails}>
                You answered {calculateScore().correctCount} out of {questions.length} correctly
              </div>
            </div>

            <div className={styles.analysisSection}>
              <h2><i className={"fas fa-chart-line"}></i> Performance Analysis</h2>
              <div className={styles.analysisContent} ref={analysisRef}>
                {isAnalyzing && !analysis ? (
                  <p style={{ textAlign: 'center', color: '#94a3b8' }}>
                    <i className={"fas fa-spinner fa-spin"}></i> Generating detailed analysis...
                  </p>
                ) : analysis ? (
                  <div dangerouslySetInnerHTML={{ __html: marked.parse(beautifyAnalysis(analysis)) }} />
                ) : null}
              </div>
            </div>

            <button className={styles.btn} onClick={restartQuiz}>
              <i className={"fas fa-redo"}></i> Start New Quiz
            </button>
          </div>
        )}
      </div>
    </div>
    </>
  );
}

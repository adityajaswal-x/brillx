"use client";

import { useState } from 'react';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import styles from './create-test.module.css';

interface Question {
  question: string;
  options: string[];
  correct_answer: string;
}

export default function CreateTestPage() {
  const { isLoaded, userId, getToken } = useAuth();
  const router = useRouter();

  const [testData, setTestData] = useState({
    test_id: '',
    title: '',
    course: '',
    description: '',
    duration: 45,
    status: 'available',
  });

  const [questions, setQuestions] = useState<Question[]>([
    {
      question: '',
      options: ['', '', '', ''],
      correct_answer: '',
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleTestDataChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTestData({
      ...testData,
      [name]: name === 'duration' ? parseInt(value) : value,
    });
  };

  const handleQuestionChange = (index: number, field: string, value: string) => {
    const updatedQuestions = [...questions];
    if (field === 'question') {
      updatedQuestions[index].question = value;
    } else if (field === 'correct_answer') {
      updatedQuestions[index].correct_answer = value;
    }
    setQuestions(updatedQuestions);
  };

  const handleOptionChange = (questionIndex: number, optionIndex: number, value: string) => {
    const updatedQuestions = [...questions];
    updatedQuestions[questionIndex].options[optionIndex] = value;
    setQuestions(updatedQuestions);
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        question: '',
        options: ['', '', '', ''],
        correct_answer: '',
      },
    ]);
  };

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const validateForm = () => {
    if (!testData.test_id || !testData.title || !testData.course || !testData.description) {
      setError('Please fill in all test information fields');
      return false;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question) {
        setError(`Question ${i + 1} is missing a question text`);
        return false;
      }
      if (q.options.some(opt => !opt)) {
        setError(`Question ${i + 1} has empty options`);
        return false;
      }
      if (!q.correct_answer) {
        setError(`Question ${i + 1} is missing a correct answer`);
        return false;
      }
      if (!q.options.includes(q.correct_answer)) {
        setError(`Question ${i + 1} correct answer must match one of the options`);
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const token = await getToken();

      const payload = {
        ...testData,
        questions_count: questions.length,
        total_marks: questions.length,
        questions: questions,
        created_at: new Date().toISOString(),
      };

      const response = await fetch('http://localhost:8000/api/create-test', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to create test');
      }

      const result = await response.json();
      setSuccess(true);
      
      // Redirect to tests page after 2 seconds
      setTimeout(() => {
        router.push('/test');
      }, 2000);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error creating test:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded || !userId) {
    return <div className={styles.loading}>Loading...</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Create New Assessment</h1>
        <p>Design a comprehensive test for your students</p>
      </div>

      {error && (
        <div className={styles.alert + ' ' + styles.error}>
          <i className="fas fa-exclamation-circle"></i>
          {error}
        </div>
      )}

      {success && (
        <div className={styles.alert + ' ' + styles.success}>
          <i className="fas fa-check-circle"></i>
          Test created successfully! Redirecting...
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        {/* Test Information Section */}
        <div className={styles.section}>
          <h2>Test Information</h2>
          
          <div className={styles.formGroup}>
            <label htmlFor="test_id">Test ID *</label>
            <input
              type="text"
              id="test_id"
              name="test_id"
              value={testData.test_id}
              onChange={handleTestDataChange}
              placeholder="e.g., html-professional-test"
              required
            />
            <small>Unique identifier for the test (use lowercase with hyphens)</small>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="title">Test Title *</label>
            <input
              type="text"
              id="title"
              name="title"
              value={testData.title}
              onChange={handleTestDataChange}
              placeholder="e.g., HTML5 Professional Certification"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="course">Course Name *</label>
            <input
              type="text"
              id="course"
              name="course"
              value={testData.course}
              onChange={handleTestDataChange}
              placeholder="e.g., Web Development Mastery"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={testData.description}
              onChange={handleTestDataChange}
              placeholder="Brief description of what this test covers..."
              rows={4}
              required
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="duration">Duration (minutes) *</label>
              <input
                type="number"
                id="duration"
                name="duration"
                value={testData.duration}
                onChange={handleTestDataChange}
                min="1"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="status">Status *</label>
              <select
                id="status"
                name="status"
                value={testData.status}
                onChange={handleTestDataChange}
                required
              >
                <option value="available">Available</option>
                <option value="disabled">Disabled</option>
              </select>
            </div>
          </div>
        </div>

        {/* Questions Section */}
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2>Questions ({questions.length})</h2>
            <button
              type="button"
              onClick={addQuestion}
              className={styles.btnAdd}
            >
              <i className="fas fa-plus"></i> Add Question
            </button>
          </div>

          {questions.map((question, qIndex) => (
            <div key={qIndex} className={styles.questionCard}>
              <div className={styles.questionHeader}>
                <h3>Question {qIndex + 1}</h3>
                {questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeQuestion(qIndex)}
                    className={styles.btnRemove}
                  >
                    <i className="fas fa-trash"></i> Remove
                  </button>
                )}
              </div>

              <div className={styles.formGroup}>
                <label>Question Text *</label>
                <textarea
                  value={question.question}
                  onChange={(e) => handleQuestionChange(qIndex, 'question', e.target.value)}
                  placeholder="Enter the question..."
                  rows={3}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Options *</label>
                {question.options.map((option, oIndex) => (
                  <div key={oIndex} className={styles.optionInput}>
                    <span className={styles.optionLabel}>Option {oIndex + 1}</span>
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                      placeholder={`Enter option ${oIndex + 1}...`}
                      required
                    />
                  </div>
                ))}
              </div>

              <div className={styles.formGroup}>
                <label>Correct Answer *</label>
                <select
                  value={question.correct_answer}
                  onChange={(e) => handleQuestionChange(qIndex, 'correct_answer', e.target.value)}
                  required
                >
                  <option value="">Select the correct answer</option>
                  {question.options.map((option, oIndex) => (
                    <option key={oIndex} value={option} disabled={!option}>
                      {option || `Option ${oIndex + 1} (empty)`}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>

        {/* Submit Section */}
        <div className={styles.formActions}>
          <button
            type="button"
            onClick={() => router.push('/tests')}
            className={styles.btnSecondary}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={styles.btnPrimary}
            disabled={loading}
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i> Creating Test...
              </>
            ) : (
              <>
                <i className="fas fa-save"></i> Create Test
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

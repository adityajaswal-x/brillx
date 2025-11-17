"use client";

import React, { useState, useEffect, useRef } from "react";
import { useAuth, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import styles from "./quizzes.module.css";

export default function QuizzesPage() {
    const { isLoaded, userId, getToken } = useAuth();
    const [quizHistory, setQuizHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchQuizHistory = async () => {
            if (!isLoaded || !userId) {
                setIsLoading(false);
                return;
            }

            try {
                setIsLoading(true);
                const token = await getToken();
                
                const response = await fetch("http://localhost:8000/api/getQuizHistory", {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                
                if (data.message === "success") {
                    setQuizHistory(data.report);
                } else {
                    window.alert("Failed to fetch quiz history");
                }
            } catch (err) {
                // setError(err.message);
                console.error("Error fetching quiz history:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchQuizHistory();
    }, [isLoaded, userId, getToken]);

    if (!isLoaded) {
        return <div className={styles.loading}>Loading...</div>;
    }

    return (
        <>
            <div className={styles["main-content"]}>
                    {isLoading ? (
                        <div className={styles.loading}>Loading quiz history...</div>
                    ) : error ? (
                        <div className={styles.error}>Error: {error}</div>
                    ) : quizHistory.length === 0 ? (
                        <div className={styles.empty}>No quiz history found</div>
                    ) : (
                        <div className={styles.quizList}>
                            {quizHistory.map((quiz, index) => (
                                <div key={quiz._id || index} className={styles.quizCard}>
                                    <h3>Quiz {index + 1}</h3>
                                    <p><strong>Quiz ID:</strong> {quiz._id}</p>
                                    <p><strong>User ID:</strong> {quiz.c_id}</p>
                                    {/* Add more quiz details based on your data structure */}
                                    {Object.entries(quiz).map(([key, value]) => {
                                        if (key !== '_id' && key !== 'c_id') {
                                            return (
                                                <p key={key}>
                                                    <strong>{key}:</strong> {JSON.stringify(value)}
                                                </p>
                                            );
                                        }
                                        return null;
                                    })}
                                </div>
                            ))}
                        </div>
                    )}
                
            </div>
        </>
    );
}

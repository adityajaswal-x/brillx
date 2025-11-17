"use client";

import { useState, useEffect } from 'react';
import { useAuth, SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import DashNav from "@/components/DashNav";
import styles from "./students.module.css";
import FilterButtons from '@/components/FilterButton';


// const studentsData = [
//     {
//         id: 0,
//         c_id: "user_asdasd",
//         name: "Aditya",
//         email: "test@gmail.com",
//         specialty: "None",
//         bio: "some bio",
//         image: "/test.png",
//         status: "active"
//     }
// ];

export default function StudentsPage() {
    const { isLoaded, userId, getToken } = useAuth();
    const [currentPage, setCurrentPage] = useState(1);
    const [studentsData, setStudentsData] = useState<
        { id: string, c_id: string, name: string, email: string, specialty: string, bio: string, image: string, status: string }[]
        >([]);
    const instructorsPerPage = 6; // Number of students to show per page


  const callProtected = async () => {
    const token = await getToken(); // Clerk session JWT
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/getOrganizationStudents`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();
    if(data.x){
        setStudentsData(data.dataList)
    }
  };

  // Filter students based on active filter
  useEffect(() => {
    const fetchData = async () => {
        console.log("Fetching data...");
        await callProtected();
    };
    fetchData();
    

    setCurrentPage(1); // Reset to first page when filter changes
  }, []);

  console.log(studentsData)
  
  if (!isLoaded) return <div>Loading...</div>;
  if (!studentsData) return <div>Loading...</div>;

  // Calculate pagination
  const totalPages = Math.ceil(studentsData.length / instructorsPerPage);
  const indexOfLastInstructor = currentPage * instructorsPerPage;
  const indexOfFirstInstructor = indexOfLastInstructor - instructorsPerPage;
  const currentStudents = studentsData.slice(indexOfFirstInstructor, indexOfLastInstructor);

  // Handle page change
  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    // Scroll to top of the students grid
    document.getElementById('students-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxPagesToShow = 5;
    
    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        pageNumbers.push(1);
        pageNumbers.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pageNumbers.push(i);
        }
        pageNumbers.push('...');
        pageNumbers.push(totalPages);
      }
    }
    
    return pageNumbers;
  };

  return (
    <>
      <div className="main-content" id="mainContent">
        <div className={styles["students-container"]}>
          <div className={styles["students-header"]}>
            <h1>Students</h1>
            <div className={styles["students-subtitle"]}>
              {/* Meet our expert students and explore their specialties */}
            </div>
          </div>

          <div className={styles["students-stats"]}>
            <span>Showing {indexOfFirstInstructor + 1}-{Math.min(indexOfLastInstructor, studentsData.length)} of {studentsData.length} students</span>
          </div>

          <div className={styles["students-grid"]} id="students-grid">
            {currentStudents.map((students) => (
              <div key={students.id} className={styles["students-card"]}>
                <div className={styles["students-header"]}>
                  <div className={styles["students-avatar"]}>
                    <i className="fas fa-user-circle"></i>
                  </div>
                  <div className={styles["students-info"]}>
                    <h3 className={styles["students-name"]}>{students.name}</h3>
                    <span className={styles["students-specialty"]}>{students.specialty}</span>
                  </div>
                  {students.status === 'featured' && (
                    <div className={`${styles["status-indicator"]} ${styles["status-featured"]}`}>
                      <div className={styles["status-dot"]}></div>
                      Featured
                    </div>
                  )}
                </div>

                <div className={styles["students-content"]}>
                  <p className={styles["students-bio"]}>{students.bio}</p>


                  <div className={styles["students-actions"]}>
                    <button className={`${styles["btn"]} ${styles["btn-primary"]}`} onClick={()=>{window.location.href=`/org/${students.c_id}`}}>
                      <i className="fas fa-user-plus"></i>
                      View Profile
                    </button>
                    {/* <button className={`${styles["btn"]} ${styles["btn-secondary"]}`}>
                      <i className="fas fa-envelope"></i>
                      Remove
                    </button> */}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className={styles["pagination"]}>
              <button
                className={`${styles["pagination-btn"]} ${styles["pagination-arrow"]}`}
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
              >
                <i className="fas fa-chevron-left"></i>
                Previous
              </button>

              <div className={styles["pagination-numbers"]}>
                {getPageNumbers().map((page, index) => (
                  page === '...' ? (
                    <span key={`dots-${index}`} className={styles["pagination-dots"]}>...</span>
                  ) : (
                    <button
                      key={page}
                      className={`${styles["pagination-btn"]} ${styles["pagination-number"]} ${
                        currentPage === page ? styles["active"] : ''
                      }`}
                      onClick={() => handlePageChange(page as number)}
                    >
                      {page}
                    </button>
                  )
                ))}
              </div>

              <button
                className={`${styles["pagination-btn"]} ${styles["pagination-arrow"]}`}
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
              >
                Next
                <i className="fas fa-chevron-right"></i>
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

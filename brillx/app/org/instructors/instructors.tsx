"use client";

import { useState, useEffect } from 'react';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import DashNav from "@/components/DashNav";
import styles from "./instructors.module.css";
import FilterButtons from '@/components/FilterButton';

// Mock instructor data - replace with your actual data source
const instructorsData = [
  // {
  //   id: 1,
  //   name: "ABC",
  //   specialty: "Web Development",
  //   bio: "Full-stack developer with 10+ years of experience in modern web technologies",
  //   students: 145,
  //   courses: 8,
  //   rating: 4.8,
  //   experience: "10 Years",
  //   status: "featured",
  //   availability: "Mon, Wed, Fri",
  //   email: "john.smith@example.com",
  //   image: "/instructors/john.jpg"
  // },
  // {
  //   id: 2,
  //   name: "BCD",
  //   specialty: "Data Science",
  //   bio: "Data scientist specializing in Python, ML, and statistical analysis",
  //   students: 98,
  //   courses: 5,
  //   rating: 4.9,
  //   experience: "8 Years",
  //   status: "active",
  //   availability: "Tue, Thu, Sat",
  //   email: "sarah.j@example.com",
  //   image: "/instructors/sarah.jpg"
  // },
  // {
  //   id: 3,
  //   name: "ASDASD",
  //   specialty: "Mobile Development",
  //   bio: "iOS and Android developer with expertise in React Native and Flutter",
  //   students: 120,
  //   courses: 6,
  //   rating: 4.7,
  //   experience: "7 Years",
  //   status: "active",
  //   availability: "Mon, Tue, Wed",
  //   email: "m.chen@example.com",
  //   image: "/instructors/michael.jpg"
  // },
  // {
  //   id: 4,
  //   name: "sdsfsda",
  //   specialty: "UI/UX Design",
  //   bio: "Creative designer focused on user-centered design and modern interfaces",
  //   students: 87,
  //   courses: 4,
  //   rating: 4.9,
  //   experience: "6 Years",
  //   status: "featured",
  //   availability: "Wed, Thu, Fri",
  //   email: "emily.r@example.com",
  //   image: "/instructors/emily.jpg"
  // },
  // {
  //   id: 5,
  //   name: "dssfddsas",
  //   specialty: "Cloud Computing",
  //   bio: "AWS and Azure certified architect specializing in cloud infrastructure",
  //   students: 132,
  //   courses: 7,
  //   rating: 4.6,
  //   experience: "9 Years",
  //   status: "active",
  //   availability: "Mon, Wed, Fri",
  //   email: "d.kumar@example.com",
  //   image: "/instructors/david.jpg"
  // },
  // {
  //   id: 6,
  //   name: "asdfsadsf",
  //   specialty: "Cybersecurity",
  //   bio: "Security expert with focus on ethical hacking and network security",
  //   students: 76,
  //   courses: 5,
  //   rating: 4.8,
  //   experience: "11 Years",
  //   status: "active",
  //   availability: "Tue, Thu",
  //   email: "lisa.a@example.com",
  //   image: "/instructors/lisa.jpg"
  // },
  // Add more instructors as needed...
];

export default function InstructorPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [activeFilter, setActiveFilter] = useState('All Instructors');
  const [filteredInstructors, setFilteredInstructors] = useState(instructorsData);
  
  const instructorsPerPage = 6; // Number of instructors to show per page

  // Filter instructors based on active filter
  useEffect(() => {
    let filtered = instructorsData;
    
    if (activeFilter === 'Featured') {
      filtered = instructorsData.filter(inst => inst.status === 'featured');
    } else if (activeFilter === 'Active') {
      filtered = instructorsData.filter(inst => inst.status === 'active');
    } else if (activeFilter !== 'All Instructors') {
      filtered = instructorsData.filter(inst => inst.specialty === activeFilter);
    }
    
    setFilteredInstructors(filtered);
    setCurrentPage(1); // Reset to first page when filter changes
  }, [activeFilter]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredInstructors.length / instructorsPerPage);
  const indexOfLastInstructor = currentPage * instructorsPerPage;
  const indexOfFirstInstructor = indexOfLastInstructor - instructorsPerPage;
  const currentInstructors = filteredInstructors.slice(indexOfFirstInstructor, indexOfLastInstructor);

  // Handle page change
  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    // Scroll to top of the instructor grid
    document.getElementById('instructors-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
        <div className={styles["instructors-container"]}>
          <div className={styles["instructors-header"]}>
            <h1>Instructors</h1>
            <div className={styles["instructors-subtitle"]}>
              Meet our expert instructors and explore their specialties
            </div>
          </div>

          {/* <FilterButtons
            filters={['All Instructors', 'Featured', 'Active', 'Web Development', 'Data Science', 'Mobile Development']}
            onFilterChange={(filter) => setActiveFilter(filter)}
            defaultActiveIndex={0}
            styles={{
              filterButtons: styles['filter-buttons'],
              filterBtn: styles['filter-btn'],
              active: styles['active']
            }}
          /> */}

          <div className={styles["instructors-stats"]}>
            <span>Showing {indexOfFirstInstructor + 1}-{Math.min(indexOfLastInstructor, filteredInstructors.length)} of {filteredInstructors.length} instructors</span>
          </div>

          <div className={styles["instructors-grid"]} id="instructors-grid">
            {currentInstructors.map((instructor) => (
              <div key={instructor.id} className={styles["instructor-card"]}>
                <div className={styles["instructor-header"]}>
                  <div className={styles["instructor-avatar"]}>
                    <i className="fas fa-user-circle"></i>
                  </div>
                  <div className={styles["instructor-info"]}>
                    <h3 className={styles["instructor-name"]}>{instructor.name}</h3>
                    <span className={styles["instructor-specialty"]}>{instructor.specialty}</span>
                  </div>
                  {instructor.status === 'featured' && (
                    <div className={`${styles["status-indicator"]} ${styles["status-featured"]}`}>
                      <div className={styles["status-dot"]}></div>
                      Featured
                    </div>
                  )}
                </div>

                <div className={styles["instructor-content"]}>
                  <p className={styles["instructor-bio"]}>{instructor.bio}</p>

                  <div className={styles["instructor-meta"]}>
                    <div className={styles["meta-item"]}>
                      <div className={styles["meta-label"]}>Students</div>
                      <div className={styles["meta-value"]}>{instructor.students}</div>
                    </div>
                    <div className={styles["meta-item"]}>
                      <div className={styles["meta-label"]}>Courses</div>
                      <div className={styles["meta-value"]}>{instructor.courses}</div>
                    </div>
                    <div className={styles["meta-item"]}>
                      <div className={styles["meta-label"]}>Rating</div>
                      <div className={styles["meta-value"]}>
                        <i className="fas fa-star" style={{color: '#fbbf24', fontSize: '12px'}}></i>
                        {' '}{instructor.rating}
                      </div>
                    </div>
                  </div>

                  <div className={styles["instructor-details"]}>
                    <div className={styles["detail-item"]}>
                      <div className={styles["detail-icon"]}>
                        <i className="fas fa-briefcase"></i>
                      </div>
                      <div className={styles["detail-info"]}>
                        <div className={styles["detail-label"]}>Experience</div>
                        <div className={styles["detail-value"]}>{instructor.experience}</div>
                      </div>
                    </div>
                    <div className={styles["detail-item"]}>
                      <div className={styles["detail-icon"]}>
                        <i className="fas fa-calendar-check"></i>
                      </div>
                      <div className={styles["detail-info"]}>
                        <div className={styles["detail-label"]}>Availability</div>
                        <div className={styles["detail-value"]}>{instructor.availability}</div>
                      </div>
                    </div>
                  </div>

                  <div className={styles["instructor-actions"]}>
                    <button className={`${styles["btn"]} ${styles["btn-primary"]}`}>
                      <i className="fas fa-user-plus"></i>
                      View Profile
                    </button>
                    <button className={`${styles["btn"]} ${styles["btn-secondary"]}`}>
                      <i className="fas fa-envelope"></i>
                      Contact
                    </button>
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

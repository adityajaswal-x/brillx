'use client' // Add this directive to mark the file as a client-side component

import { useParams } from 'next/navigation';
import styles from './profile.module.css';
import { useState } from 'react';

interface UserData {
    name: string;
    email: string;
    role: string;
    subscriptionType: string;
    joinDate: string;
    avatar: string;
    subscription: {
      plan: string;
      status: string;
      nextBilling: string;
    };
  }
  

const UserProfile = () => {
  const { uid } = useParams(); // 'slug' is the dynamic parameter in the URL

//   return (
//     <div>
//       <h1>User Profile</h1>
//       <p>Displaying profile for user with slug: {slug}</p>
//     </div>
//   );
    const user = {
        imageUrl: "https://img.freepik.com/premium-vector/user-circle-outline-gradient-style_78370-7034.jpg?w=1480",
        firstName: "",
        fullName: "",
    }

    const [userData, setUserData] = useState<UserData>({
        name: "Aditya Jaswal",
        email: "ajcrownx@gmail.com",
        role: "User",
        subscriptionType: "Pro User",
        joinDate: "January 2025",
        avatar: "/avatar.jpg", // Replace with actual avatar
        subscription: {
          plan: "Pro",
          status: "Active",
          nextBilling: "Dec 14, 2025",
        },
      });

  return (
    <div className={styles.container}>
      {/* <UserProfile /> */}
      {/* Hero Section with Profile Header */}
      <div className={styles.heroSection}>
        <div className={styles.profileHeader}>
          <div className={styles.avatarSection}>
            <div className={styles.avatarWrapper}>
              <div className={styles.avatar}>
                <span className={styles.avatarText}>
                  {/* {userData.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")} */}
                  <img
                    src={user.imageUrl}
                    alt={`${user.firstName}'s profile`}
                    width={160}
                    height={160}
                    style={{borderRadius: "60px"}}
                  />
                </span>
              </div>
              <button className={styles.avatarEditButton}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
              </button>
            </div>
            <div className={styles.profileInfo}>
              <h1 className={styles.userName}>{user.fullName}</h1>
              <p className={styles.userRole}>{userData.role} • {userData.subscriptionType}</p>
              <p className={styles.joinDate}>Member since {userData.joinDate}</p>
            </div>
          </div>

          {/* <div className={styles.statsGrid}>
            {stats.map((stat, index) => (
              <div key={index} className={styles.statCard}>
                <div className={styles.statValue}>{stat.value}</div>
                <div className={styles.statLabel}>{stat.label}</div>
              </div>
            ))}
          </div> */}
        </div>
      </div>

      {/* Main Content */}
      <div className={styles.mainContent}>
        {/* Subscription Status Card */}
        <div className={styles.subscriptionCard}>
          <div className={styles.subscriptionHeader}>
            <div>
              <h3>Current Subscription</h3>
              <p className={styles.subscriptionPlan}>
                {userData.subscription.plan} Plan
              </p>
            </div>
            <span
              className={`${styles.statusBadge} ${
                userData.subscription.status === "Active" ? styles.active : styles.inactive
              }`}
            >
              {userData.subscription.status}
            </span>
          </div>
          <div className={styles.subscriptionDetails}>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Next Billing</span>
              <span className={styles.detailValue}>{userData.subscription.nextBilling}</span>
            </div>
            <button className={styles.manageButton} onClick={()=>{window.location.href='/subscriptions'}}>Manage Subscription</button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default UserProfile;
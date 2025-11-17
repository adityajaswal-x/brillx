"use client";
import React, { useState } from "react";
import Image from "next/image";
import styles from "./profile.module.css";
import { useUser } from "@clerk/nextjs";
import { useClerk } from '@clerk/clerk-react';
import { UserProfile } from '@clerk/clerk-react';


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

const  ProfilePage  = () => {
  const { user } = useUser() || {};


  const [activeTab, setActiveTab] = useState<"account" | "security" | "preferences">("account");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);


  // Sample user data - replace with actual data from your auth system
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

  const [formData, setFormData] = useState({
    name: userData.name,
    email: userData.email,
    phone: "7590878893",
    bio: "Full-stack developer passionate about building great products",
    location: "India",
    website: "https://brillx.com",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    // Add your save logic here
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setUserData({ ...userData, name: formData.name, email: formData.email });
    setIsSaving(false);
    setIsEditing(false);
  };

  const stats = [
    { label: "Projects", value: "12" },
    { label: "Hours Learned", value: "248" },
    { label: "Certificates", value: "8" },
    { label: "Rank", value: "#1,234" },
  ];

  
  if (!user) return null;

  return (
    <div className={styles.container}>
      {/* <UserProfile /> */}
      {/* Hero Section with Profile Header */}
      {/* <div className={styles.heroSection}>
        <div className={styles.profileHeader}>
          <div className={styles.avatarSection}>
            <div className={styles.avatarWrapper}>
              <div className={styles.avatar}>
                <span className={styles.avatarText}>
                  {userData.name
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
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

          <div className={styles.statsGrid}>
            {stats.map((stat, index) => (
              <div key={index} className={styles.statCard}>
                <div className={styles.statValue}>{stat.value}</div>
                <div className={styles.statLabel}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div> */}

      {/* Main Content */}
      <div className={styles.mainContent}>
        <UserProfile />
        {/* Subscription Status Card */}
        {/* <div className={styles.subscriptionCard}>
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
        </div> */}

        {/* Tabs Navigation */}
        {/* <div className={styles.tabsContainer}>
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${activeTab === "account" ? styles.activeTab : ""}`}
              onClick={() => setActiveTab("account")}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              Account
            </button>
            <button
              className={`${styles.tab} ${activeTab === "security" ? styles.activeTab : ""}`}
              onClick={() => setActiveTab("security")}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              Security
            </button>
            <button
              className={`${styles.tab} ${activeTab === "preferences" ? styles.activeTab : ""}`}
              onClick={() => setActiveTab("preferences")}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="12" cy="12" r="3" />
                <path d="M12 1v6m0 6v6m9-9h-6m-6 0H3" />
              </svg>
              Preferences
            </button>
          </div>
        </div> */}

        {/* Tab Content */}
        {/* <div className={styles.tabContent}>
          {activeTab === "account" && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2>Account Information</h2>
                {!isEditing ? (
                  <button className={styles.editButton} onClick={() => setIsEditing(true)}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                    Edit Profile
                  </button>
                ) : (
                  <div className={styles.editActions}>
                    <button
                      className={styles.cancelButton}
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </button>
                    <button
                      className={styles.saveButton}
                      onClick={handleSave}
                      disabled={isSaving}
                    >
                      {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                )}
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={styles.input}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Location</label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={styles.input}
                  />
                </div>
                <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                  <label className={styles.label}>Website</label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={styles.input}
                  />
                </div>
                <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                  <label className={styles.label}>Bio</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={styles.textarea}
                    rows={4}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <div className={styles.section}>
              <h2>Security Settings</h2>
              <div className={styles.securitySection}>
                <div className={styles.securityItem}>
                  <div className={styles.securityInfo}>
                    <h3>Password</h3>
                    <p>Last changed 3 months ago</p>
                  </div>
                  <button className={styles.changeButton}>Change Password</button>
                </div>
                <div className={styles.securityItem}>
                  <div className={styles.securityInfo}>
                    <h3>Two-Factor Authentication</h3>
                    <p>Add an extra layer of security to your account</p>
                  </div>
                  <button className={styles.enableButton}>Enable 2FA</button>
                </div>
                <div className={styles.securityItem}>
                  <div className={styles.securityInfo}>
                    <h3>Active Sessions</h3>
                    <p>Manage devices where you're logged in</p>
                  </div>
                  <button className={styles.viewButton}>View Sessions</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "preferences" && (
            <div className={styles.section}>
              <h2>Preferences</h2>
              <div className={styles.preferencesSection}>
                <div className={styles.preferenceItem}>
                  <div>
                    <h3>Email Notifications</h3>
                    <p>Receive updates about your account activity</p>
                  </div>
                  <label className={styles.switch}>
                    <input type="checkbox" defaultChecked />
                    <span className={styles.slider}></span>
                  </label>
                </div>
                <div className={styles.preferenceItem}>
                  <div>
                    <h3>Marketing Emails</h3>
                    <p>Get tips, updates and offers</p>
                  </div>
                  <label className={styles.switch}>
                    <input type="checkbox" />
                    <span className={styles.slider}></span>
                  </label>
                </div>
                <div className={styles.preferenceItem}>
                  <div>
                    <h3>Dark Mode</h3>
                    <p>Switch to dark theme</p>
                  </div>
                  <label className={styles.switch}>
                    <input type="checkbox" />
                    <span className={styles.slider}></span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div> */}

        {/* Danger Zone */}
        {/* <div className={styles.dangerZone}>
          <h3>Danger Zone</h3>
          <p>Irreversible actions that affect your account</p>
          <div className={styles.dangerActions}>
            <button className={styles.dangerButton}>Deactivate Account</button>
            <button className={styles.dangerButtonDelete}>Delete Account</button>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default ProfilePage;

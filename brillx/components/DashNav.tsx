'use client';

import { useState, useEffect } from 'react';
import Link from "next/link";
import Image from 'next/image';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import SideMenu from './SideMenu';
import "./DashNavStyle.css";

export default function DashboardNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };


  // Load saved states on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    const savedMenuState = localStorage.getItem('sideMenuOpen');
    
    if (savedTheme === 'dark') {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
    
    if (savedMenuState === 'true') {
      setIsMenuOpen(true);
    }
  }, []);

  // Save menu state whenever it changes
  useEffect(() => {
    localStorage.setItem('sideMenuOpen', String(isMenuOpen));
  }, [isMenuOpen]);

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setIsDarkMode(true);
    }
  };

  return (
    <>
      <nav className="bx_navbar">
        <div className="bx_navbar-left">
          <button className="menu-btn" onClick={toggleMenu}>
            <div className="menu-image">
              <Image 
                src="/images/menus.png" 
                alt="Menu Icon" 
                width={22} 
                height={22}
              />
            </div>
          </button>

          <div className="logo">
            <a href="/dashboard">
            <img 
              src="/images/brillx-logo.png" 
              alt="BrillX Logo"
              className="logo-img"
            />
            </a>
          </div>
        </div>

        <div className="bx_navbar-right">
          <div className="search-container">
            <input 
              type="text" 
              className="search-box" 
              placeholder="Search"
            />
            <i className="fas fa-search search-icon"></i>
          </div>

          <label>
            <input 
                className="toggle-checkbox" 
                type="checkbox" 
                id="themeToggle"
                checked={isDarkMode}
                onChange={toggleTheme}
            />
            <div className="toggle-slot">
              <div className="sun-icon-wrapper">
                <div className="iconify sun-icon" data-icon="feather-sun"></div>
              </div>
              <div className="toggle-button"></div>
              <div className="moon-icon-wrapper">
                <div className="iconify moon-icon" data-icon="feather-moon"></div>
              </div>
            </div>
          </label>

          <div className="icon-container">
            <div className="notification-icon">
              <Image 
                src="/images/bell.png" 
                alt="Notification Icon" 
                width={30}
                height={30}
                className="icon-img"
              />
              <div className="notification-badge"></div>
            </div>

            <div className="profile-icon">
            <SignedIn>
              <UserButton 
                appearance={{
                  elements: {
                    avatarBox: "profile-img user-avatar"
                  }
                }}
              />
            </SignedIn>
            </div>
            
            <SignedOut>
              <div className="profile-icon">
                <Image 
                  src="/images/user.png" 
                  alt="User Profile" 
                  width={35}
                  height={35}
                  className="profile-img"
                />
              </div>
            </SignedOut>
          </div>
        </div>
      </nav>

      <SideMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useAuth, SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './SideMenuStyle.css';

interface SideMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SideMenu({ isOpen, onClose }: SideMenuProps) {
  const { isLoaded, userId, getToken } = useAuth();
  const [protectedResult, setProtectedResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  const callProtected = async () => {
      try {
      const token = await getToken(); // Clerk session JWT
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/getUserType`, {
          headers: {
          Authorization: `Bearer ${token}`,
          },
      });

      const data = await res.json();
      setProtectedResult(data?.type ?? "none"); // assuming API returns { type: "none" | "user" | ... }
      } catch (error) {
      console.error("Error fetching user type:", error);
      setProtectedResult("none");
      } finally {
      setLoading(false);
      }
  };

  useEffect(() => {
    callProtected();
  }, []);

  if (loading) {
    return <p>Loading...</p>;
  }


  const emptyMenuItem = [
    {
      section: 'Home',
      items: [
        { href: '/dashboard', icon: 'fas fa-tachometer-alt', text: 'Dashboard' }
      ]
    }
  ]

  const userMenuItems = [
    {
      section: 'Home',
      items: [
        { href: '/dashboard', icon: 'fas fa-tachometer-alt', text: 'Dashboard' },
        { href: '/student-report', icon: 'fas fa-chart-bar', text: 'Student Report' },
      ]
    },
    {
      section: 'Learning',
      items: [
        { href: '/courses', icon: 'fas fa-book', text: 'Courses' },
        { href: '/assignments', icon: 'fas fa-tasks', text: 'Assignments' },
        { href: '/quizzes', icon: 'fas fa-question-circle', text: 'Quizzes' },
        { href: '/test', icon: 'fas fa-file-alt', text: 'Test' },
      ]
    },
    {
      section: 'Mentor',
      items: [
        { href: '/ai-mentor', icon: 'fas fa-robot', text: 'AI Mentor' },
        { href: '/pdf-chat', icon: 'fas fa-file-pdf', text: 'PDF Chatbot' }
      ]
    },
    {
      section: 'Social',
      items: [
        { href: '/community', icon: 'fas fa-users', text: 'Community' },
        { href: '/help-support', icon: 'fas fa-life-ring', text: 'Help & Support' },
      ]
    },
    {
      section: 'User',
      items: [
        { href: '/profile', icon: 'fas fa-address-card', text: 'Profile' },
        { href: '/subscriptions', icon: 'fas fa-star', text: 'Subscriptions' },
      ]
    }
  ];


  const creatorMenuItems = [
    {
      section: 'Home',
      items: [
        { href: '/dashboard', icon: 'fas fa-tachometer-alt', text: 'Dashboard' },
        { href: '/student-report', icon: 'fas fa-chart-bar', text: 'Student Report' },
      ]
    },
    {
      section: 'Creator',
      items: [
        { href: '/create-course', icon: 'fas fa-plus', text: 'Create Courses' },
        { href: '/courses', icon: 'fas fa-book', text: 'Courses' },
        { href: '/quizzes', icon: 'fas fa-question-circle', text: 'Quizzes' },
        { href: '/create-test', icon: 'fas fa-circle-plus', text: 'Create Test' },
        { href: '/test', icon: 'fas fa-file-alt', text: 'Test' },
      ]
    },
    {
      section: 'Mentor',
      items: [
        { href: '/ai-mentor', icon: 'fas fa-robot', text: 'AI Mentor' },
        { href: '/pdf-chat', icon: 'fas fa-file-pdf', text: 'PDF Chatbot' }
      ]
    },
    {
      section: 'Social',
      items: [
        { href: '/community', icon: 'fas fa-users', text: 'Community' },
        { href: '/help-support', icon: 'fas fa-life-ring', text: 'Help & Support' },
      ]
    },
    {
      section: 'User',
      items: [
        { href: '/profile', icon: 'fas fa-address-card', text: 'Profile' },
        { href: '/subscriptions', icon: 'fas fa-star', text: 'Subscriptions' },
      ]
    }
  ];

  const organizationMenuItems = [
    {
      section: 'Home',
      items: [
        { href: '/dashboard', icon: 'fas fa-tachometer-alt', text: 'Dashboard' },
        { href: '/org/students', icon: 'fas fa-user', text: 'Students' },
        { href: '/org/instructors', icon: 'fas fa-chalkboard-user', text: 'Instructors' },
      ]
    },
    {
      section: 'Organization',
      items: [
        { href: '/create-course', icon: 'fas fa-plus', text: 'Create Courses' },
        { href: '/courses', icon: 'fas fa-book', text: 'Courses' },
        // { href: '/batches', icon: 'fas fa-users', text: 'Batches' },
        { href: '/assignments', icon: 'fas fa-tasks', text: 'Assignments' },
        { href: '/create-test', icon: 'fas fa-circle-plus', text: 'Create Test' },
        { href: '/quizzes', icon: 'fas fa-question-circle', text: 'Quizzes' },
        { href: '/test', icon: 'fas fa-file-alt', text: 'Test' },
      ]
    },
    // {
    //   section: 'Learning',
    //   items: [
    //     { href: '/courses', icon: 'fas fa-book', text: 'Courses' }
    //   ]
    // },
    {
      section: 'Mentor',
      items: [
        { href: '/ai-mentor', icon: 'fas fa-robot', text: 'AI Mentor' },
        { href: '/pdf-chat', icon: 'fas fa-file-pdf', text: 'PDF Chatbot' }
      ]
    },
    {
      section: 'Social',
      items: [
        { href: '/community', icon: 'fas fa-users', text: 'Community' },
        { href: '/help-support', icon: 'fas fa-life-ring', text: 'Help & Support' },
      ]
    },
    {
      section: 'User',
      items: [
        { href: '/profile', icon: 'fas fa-address-card', text: 'Profile' },
        { href: '/subscriptions', icon: 'fas fa-star', text: 'Subscriptions' },
      ]
    }
  ];

  const organizationStudentMenuItems = [
    {
      section: 'Home',
      items: [
        { href: '/dashboard', icon: 'fas fa-tachometer-alt', text: 'Dashboard' },
      ]
    },
    {
      section: 'Organization',
      items: [
        { href: '/courses', icon: 'fas fa-book', text: 'Courses' },
        { href: '/batches', icon: 'fas fa-users', text: 'Batches' },
        { href: '/assignments', icon: 'fas fa-tasks', text: 'Assignments' },
        { href: '/quizzes', icon: 'fas fa-question-circle', text: 'Quizzes' },
        { href: '/test', icon: 'fas fa-file-alt', text: 'Test' },
      ]
    },
    // {
    //   section: 'Learning',
    //   items: [
    //     { href: '/courses', icon: 'fas fa-book', text: 'Courses' }
    //   ]
    // },
    {
      section: 'Mentor',
      items: [
        { href: '/ai-mentor', icon: 'fas fa-robot', text: 'AI Mentor' },
        { href: '/pdf-chat', icon: 'fas fa-file-pdf', text: 'PDF Chatbot' }
      ]
    },
    {
      section: 'Social',
      items: [
        { href: '/community', icon: 'fas fa-users', text: 'Community' },
        { href: '/help-support', icon: 'fas fa-life-ring', text: 'Help & Support' },
      ]
    },
    {
      section: 'User',
      items: [
        { href: '/profile', icon: 'fas fa-address-card', text: 'Profile' },
        { href: '/subscriptions', icon: 'fas fa-star', text: 'Subscriptions' },
      ]
    }
  ];

  let menuItems;

  if (protectedResult === "none") {
    menuItems = emptyMenuItem;
  }
  else if(protectedResult?.startsWith("organization_a")){
    menuItems = organizationMenuItems;
  }
  else if(protectedResult?.startsWith("organization_i")){
    menuItems = organizationMenuItems;
  }
  else if(protectedResult?.startsWith("organization_s")){
    menuItems = organizationStudentMenuItems;
  }
  else if (protectedResult === "creator") {
    menuItems = creatorMenuItems;
  }
  else{
    menuItems = userMenuItems;
  }

  return (
    <div className={`side-menu ${isOpen ? 'active' : ''}`}>
      <div className="menu-items">
        {menuItems?.map((section, sectionIndex) => (
          <div key={sectionIndex}>
            <div className="menu-section">{section.section}</div>
            {section.items.map((item, itemIndex) => (
              <Link 
                key={itemIndex}
                href={item.href}
                className={`menu-item ${pathname === item.href ? 'active' : ''}`}
                onClick={onClose}
              >
                <i className={`${item.icon} menu-icon`}></i>
                <span className="menu-text">{item.text}</span>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

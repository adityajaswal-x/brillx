"use client";
// import { auth, currentUser, clerkClient } from "@clerk/nextjs/server";
import { useAuth, SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { useState, useEffect, JSX } from "react";
import JoinPage from "./join";
import StudentDashboard from "./student_dashboard";
import CreatorDashboard from "./creator_dashboard";
import UserDashboard from "./user_dashboard";
import OrganizationDashboard from "./organization_dashboard";

export default function DashboardPage() {
    const { isLoaded, userId, getToken } = useAuth();
    const [protectedResult, setProtectedResult] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    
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
      
    if (!isLoaded) return <div>Loading...</div>;
    
    const dashboards: Record<string, JSX.Element> = {
        none: <JoinPage />,
        user: <UserDashboard />,
        creator: <CreatorDashboard />,
        student: <StudentDashboard />,
        organization: <OrganizationDashboard />,
      };

    const organizationRoles = ['organization_admin', 'organization_inst', 'organization_std'];

    return (
        <main style={{ padding: 0 }}>
          {protectedResult 
            ? dashboards[organizationRoles.includes(protectedResult) ? 'organization' : protectedResult] || <JoinPage /> 
            : <JoinPage />}
        </main>
    );
}

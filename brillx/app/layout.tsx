"use client"

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import Nav from "@/components/Nav";
import DashNav from "@/components/DashNav"
import { usePathname } from 'next/navigation';


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// export const metadata: Metadata = {
//   title: "BrillX",
//   description: "Educational Learning Platform With AI",
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();

  // List of paths where Navbar should NOT be shown
  const hideNavbarRoutes = ['/sign-in', '/sign-up', '/'];

  // Check if the current pathname matches any route where Navbar should be hidden
  const shouldHideNavbar = hideNavbarRoutes.includes(pathname || "");

  return (
    <ClerkProvider>
        {/* <Nav /> */}
      <html lang="en">
        <head>
        <link 
          rel="stylesheet" 
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" 
        />
        </head>
        <body>
          {!shouldHideNavbar && <DashNav />}
          <main className="main-body">{children}</main>
          </body>
      </html>
    </ClerkProvider>
  );
}

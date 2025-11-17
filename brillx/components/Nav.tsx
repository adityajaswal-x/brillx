import Link from "next/link";
import Image from 'next/image';
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import styles from "./NavStyle.module.css";


export default async function Nav() {
  return (
    <nav className={styles["nav"]}>
      <div className={styles["nav-left"]}>
        <Image 
          src="/images/brillx-logo.png" 
          alt="BrillX Logo" 
          width={100} 
          height={50}
          className={styles["logo-image"]}
        />
      </div>
      
      {/* <div className="nav-center">
        <Link href="/">Home</Link>
        <Link href="/about">About</Link>
        <Link href="/#Features">Features</Link>
      </div> */}

      <div className={styles["nav-right"]}>
        <Link href="/">Home</Link>
        <Link href="/#about">About</Link>
        {/* <Link href="/#Features">Features</Link> */}
        <Link href="/#faq">Faq</Link>
        
        <SignedIn>
          <UserButton />
        </SignedIn>
        <SignedOut>
          <div className={styles["auth-buttons"]}>
            <Link href="/sign-in" className={styles["btn-signin"]}>Login</Link>
            <Link href="/sign-up" className={styles["btn-signup"]}>Signup</Link>
          </div>
        </SignedOut>
      </div>
    </nav>
  );
}

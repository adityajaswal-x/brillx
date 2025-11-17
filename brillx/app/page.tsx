import Link from "next/link";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import Counter from "@/components/Counter";
import Nav from "@/components/Nav";

import Home from "./home";

export default function HomePage() {
  return (
    <main style={{ padding: 0 }}>
      <Nav />
      <section style={{ marginTop: 0 }}>
        {/* <SignedIn>
          <p>You are signed in. Go to your <Link href="/dashboard">dashboard</Link>.</p>
        </SignedIn>
        <SignedOut>
          <p>Welcome! Please sign in to continue.</p>
        </SignedOut> */}
        <Home />
      </section>
    </main>
  );
}

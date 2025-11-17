"use client";

import { useAuth, SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";
import { useState } from "react";

export default function Home() {
  const { isLoaded, userId, getToken } = useAuth();
  const [protectedResult, setProtectedResult] = useState<any>(null);
  const [itemResult, setItemResult] = useState<any>(null);

  if (!isLoaded) return <div>Loading...</div>;

  const callProtected = async () => {
    const token = await getToken(); // Clerk session JWT
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/api/protected`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    setProtectedResult(await res.json());
  };

  const createItem = async () => {
    const token = await getToken();
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE}/items`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Only needed if your backend route requires auth; your /items doesn't.
        // Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name: "Sample", value: 42 }),
    });
    setItemResult(await res.json());
  };

  return (
    <main style={{ padding: 24 }}>
      <SignedOut>
        <SignInButton />
      </SignedOut>

      <SignedIn>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <UserButton />
          <div>Signed in as: {userId}</div>
        </div>

        <div style={{ marginTop: 24, display: "flex", gap: 12 }}>
          <button onClick={callProtected}>Call /api/protected</button>
          <button onClick={createItem}>POST /items</button>
        </div>

        <pre style={{ marginTop: 16 }}>{protectedResult && JSON.stringify(protectedResult, null, 2)}</pre>
        <pre style={{ marginTop: 16 }}>{itemResult && JSON.stringify(itemResult, null, 2)}</pre>
      </SignedIn>
    </main>
  );
}

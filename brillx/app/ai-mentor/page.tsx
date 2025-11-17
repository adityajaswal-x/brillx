import { currentUser } from "@clerk/nextjs/server";
import DashNav from "@/components/DashNav";
import AIMentorPage from "./ai-mentor";

export default async function AIMentor() {
  const user = await currentUser();
  // middleware already protects this route, but we can be safe:
  if (!user) return null;


  
  return (
    <main style={{ padding: 0 }}>
      {/* <DashNav /> */}
      <AIMentorPage />
    </main>
  );
}

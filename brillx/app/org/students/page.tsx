import { currentUser } from "@clerk/nextjs/server";
import DashNav from "@/components/DashNav";
import StudentsPage from "./students";

export default async function Students() {
  const user = await currentUser();
  // middleware already protects this route, but we can be safe:
  if (!user) return null;


  
  return (
    <main style={{ padding: 0 }}>
      {/* <DashNav /> */}
      <StudentsPage />
    </main>
  );
}

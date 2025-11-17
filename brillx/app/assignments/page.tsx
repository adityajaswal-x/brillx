import { currentUser } from "@clerk/nextjs/server";
import DashNav from "@/components/DashNav";
import AssignmentsPage from "./assignments";

export default async function Batches() {
  const user = await currentUser();
  // middleware already protects this route, but we can be safe:
  if (!user) return null;


  
  return (
    <main style={{ padding: 0 }}>
      {/* <DashNav /> */}
      <AssignmentsPage />
    </main>
  );
}

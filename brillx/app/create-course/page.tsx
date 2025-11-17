import { currentUser } from "@clerk/nextjs/server";
import DashNav from "@/components/DashNav";
import CreateCoursePage from "./create-course";

export default async function CreateCourses() {
  const user = await currentUser();
  // middleware already protects this route, but we can be safe:
  if (!user) return null;


  
  return (
    <main style={{ padding: 0 }}>
      {/* <DashNav /> */}
      <CreateCoursePage />
    </main>
  );
}

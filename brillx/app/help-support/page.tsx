import { currentUser } from "@clerk/nextjs/server";
import DashNav from "@/components/DashNav";
import HelpSupportPage from "./help-support";

export default async function Community() {
  const user = await currentUser();
  // middleware already protects this route, but we can be safe:
  if (!user) return null;


  
  return (
    <main style={{ padding: 0 }}>
      {/* <DashNav /> */}
      <HelpSupportPage />
    </main>
  );
}

import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth-helpers";
import Nav from "@/components/Nav";

const AppLayout = async ({ children }: { children: React.ReactNode }) => {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen">
      <Nav user={{ name: user.name, role: user.role }} />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
};

export default AppLayout;

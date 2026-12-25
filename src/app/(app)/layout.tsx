import { redirect } from "next/navigation";
import { BottomNav } from "@/components/BottomNav";
import { EntryProvider } from "@/components/EntryProvider";
import { getUser } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!(await getUser())) redirect("/login");
  return (
    <EntryProvider>
      <main className="mx-auto max-w-lg px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[calc(7rem+env(safe-area-inset-bottom))] md:max-w-4xl md:pt-8 md:pb-36">
        {children}
      </main>
      <BottomNav />
    </EntryProvider>
  );
}

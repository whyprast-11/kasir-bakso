import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import PosApp from "@/components/PosApp";
import { LoginScreen } from "@/components/LoginScreen";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "POS Bakso Mas Adit — Kasir" },
      {
        name: "description",
        content: "Kasir warung Bakso Mas Adit: catat penjualan, kelola menu, dan lihat laporan harian.",
      },
      { property: "og:title", content: "POS Bakso Mas Adit — Kasir" },
      {
        property: "og:description",
        content: "Kasir warung Bakso Mas Adit: catat penjualan, kelola menu, dan lihat laporan harian.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  // undefined = sesi belum diperiksa (juga saat halaman dirender di server)
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    void supabase.auth.getSession().then(({ data: current }) => setSession(current.session));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;
  const [userName, setUserName] = useState("");
  useEffect(() => {
    setUserName("");
    if (!userId) return;
    let active = true;
    void supabase
      .from("profiles")
      .select("display_name")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data }) => {
        const value = data?.["display_name"];
        if (active && typeof value === "string") setUserName(value);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  if (session === undefined) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-[var(--bg)] text-[var(--muted)]">
        <Loader2 size={28} className="animate-spin" aria-label="Memuat" />
      </div>
    );
  }
  if (!session) return <LoginScreen />;

  return (
    <PosApp
      key={session.user.id}
      userEmail={session.user.email ?? ""}
      userName={userName}
      onLogout={() => void supabase.auth.signOut()}
    />
  );
}

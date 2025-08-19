"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
export default function LogoutPage() {
  const { signOut } = useAuth();
  const router = useRouter();
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        if (typeof window !== "undefined") localStorage.removeItem("empresa_id");
        await signOut?.();
      } finally {
        if (mounted) router.replace("/login");
      }
    })();
    return () => { mounted = false; };
  }, [router, signOut]);
  return <main className="p-6 text-sm text-muted-foreground">Saindo…</main>;
}
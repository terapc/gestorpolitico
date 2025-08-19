"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const { signInWithPassword, loading, session } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null); setSubmitting(true);
    try {
      await signInWithPassword(email, senha);
      router.push("/selecionar-empresa");
    } catch (err: any) {
      setErro(err?.message || "Falha ao autenticar.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!loading && session) { router.replace("/selecionar-empresa"); return null; }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 border p-6 rounded-lg">
        <h1 className="text-xl font-semibold">Entrar</h1>
        <input className="w-full border rounded p-2" placeholder="E-mail"
               value={email} onChange={function (e) { setEmail(e.target.value); }} />
        <input className="w-full border rounded p-2" placeholder="Senha" type="password"
               value={senha} onChange={function (e) { setSenha(e.target.value); }} />
        {erro ? <p className="text-red-600 text-sm">{erro}</p> : null}
        <button className="w-full bg-black text-white rounded p-2" disabled={submitting}>
          {submitting ? "Entrando..." : "Continuar"}
        </button>
      </form>
    </main>
  );
}
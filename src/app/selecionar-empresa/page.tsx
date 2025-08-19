"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useEmpresasDoUsuario } from "@/hooks/useEmpresasDoUsuario";

export default function SelecionarEmpresaPage() {
  const router = useRouter();
  const { data, isLoading, error } = useEmpresasDoUsuario();

  useEffect(function () {
    if (!isLoading && data && data.length === 1) {
      localStorage.setItem("empresa_id", data[0].id);
      router.replace("/dashboard");
    }
  }, [isLoading, data, router]);

  if (isLoading) return <main className="p-6">Carregando...</main>;
  if (error) return <main className="p-6 text-red-600">Erro: {String((error as any).message || error)}</main>;

  return (
    <main className="p-6">
      <h1 className="text-xl font-semibold mb-4">Selecione a empresa</h1>
      <ul className="space-y-2">
        {(data ?? []).map(function (e) {
          return (
            <li key={e.id}>
              <button
                onClick={function () {
                  localStorage.setItem("empresa_id", e.id);
                  router.push("/dashboard");
                }}
                className="border rounded p-3 w-full text-left hover:bg-gray-50"
              >
                {e.nome || "Sem nome (" + e.id + ")"}
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
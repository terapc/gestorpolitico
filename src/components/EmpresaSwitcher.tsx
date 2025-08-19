"use client";

import { useEmpresa } from "@/hooks/useEmpresa";
import { useState } from "react";
import Link from "next/link";

export default function EmpresaSwitcher() {
  const { empresas, empresaId, empresaAtual, selecionar, limparSelecao, carregando, recarregar } = useEmpresa();
  const [open, setOpen] = useState(false);

  if (carregando) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-500">
        Carregando empresas…
      </div>
    );
  }

  if (!empresas.length) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm text-red-600">Nenhuma empresa vinculada.</span>
        <button className="text-sm underline" onClick={() => recarregar()}>Tentar novamente</button>
        <Link href="/logout" className="text-sm underline">Sair</Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="text-sm">
        <span className="text-gray-500">Empresa:</span>{" "}
        <strong>{empresaAtual?.nome ?? "—"}</strong>
      </div>

      <button
        className="px-2 py-1 text-sm border rounded hover:bg-gray-50"
        onClick={() => setOpen((o) => !o)}
        title="Trocar de empresa"
      >
        Trocar
      </button>

      {open && (
        <div className="absolute mt-8 z-50 bg-white border rounded shadow p-2">
          {empresas.map((e) => (
            <button
              key={e.id}
              className={`block w-full text-left px-3 py-2 rounded hover:bg-gray-100 ${
                empresaId === e.id ? "font-semibold" : ""
              }`}
              onClick={() => {
                selecionar(e.id);
                setOpen(false);
              }}
            >
              {e.nome} {e.administrador ? " (admin)" : ""}
            </button>
          ))}
          <div className="h-px bg-gray-200 my-2" />
          <button
            className="block w-full text-left px-3 py-2 rounded hover:bg-gray-100 text-red-600"
            onClick={() => {
              limparSelecao();
              setOpen(false);
            }}
          >
            Limpar seleção
          </button>
          <Link href="/logout" className="block px-3 py-2 rounded hover:bg-gray-100">
            Sair
          </Link>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useEmpresa } from "@/hooks/useEmpresa";

export default function Topbar() {
  const { empresas, empresaId, selecionar, limparSelecao } = useEmpresa();
  const [open, setOpen] = useState(false);

  const nomeAtual = (empresas.find(e => e.id === empresaId)?.nome) ?? "-";

  return (
    <header className="border-b bg-white">
      <div className="mx-auto max-w-4xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="font-semibold">
            Gestor Político SaaS
          </Link>
          <nav className="text-sm flex items-center gap-4">
            <Link href="/dashboard" className="hover:underline">Dashboard</Link>
            <Link href="/contatos" className="hover:underline">Contatos</Link>
            <Link href="/campanhas" className="hover:underline">Campanhas</Link>
          </nav>
        </div>

        <div className="relative">
          <span className="mr-2 text-sm">Empresa:</span>
          <button
            onClick={() => setOpen(o => !o)}
            className="px-2 py-1 border rounded text-sm"
          >
            {nomeAtual} <span className="ml-1 text-xs opacity-60">Trocar</span>
          </button>

          {open ? (
            <div className="absolute right-0 mt-2 w-64 rounded border bg-white shadow z-50">
              <div className="max-h-64 overflow-auto py-1">
                {empresas.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-gray-500">Sem empresas</div>
                ) : (
                  empresas.map(e => (
                    <button
                      key={e.id}
                      className={
                        "block w-full text-left px-3 py-2 text-sm hover:bg-gray-100 " +
                        (empresaId === e.id ? "font-semibold" : "")
                      }
                      onClick={() => { selecionar(e.id); setOpen(false); }}
                    >
                      {e.nome ?? e.id}
                    </button>
                  ))
                )}

                <div className="border-t my-1" />
                <button
                  className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-100 text-red-600"
                  onClick={() => { limparSelecao(); setOpen(false); }}
                >
                  Limpar seleção
                </button>
                <Link href="/logout" className="block px-3 py-2 text-sm hover:bg-gray-100">
                  Sair
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
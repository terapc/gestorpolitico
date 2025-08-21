"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, LogOut, Building, ChevronDown } from "lucide-react";
import { useEmpresa } from "@/hooks/useEmpresa";
import { useAuth } from "@/hooks/useAuth";

export default function Topbar() {
  const { empresas, empresaId, selecionar, limparSelecao } = useEmpresa();
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [openEmpresa, setOpenEmpresa] = useState(false);
  const [openUser, setOpenUser] = useState(false);

  const nomeAtual = (empresas.find(e => e.id === empresaId)?.nome) ?? "-";
  const nomeUsuario = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Usuário';

  const handleLogout = async () => {
    try {
      await signOut();
      router.push('/login');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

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

        <div className="flex items-center gap-4">
          {/* Seletor de Empresa */}
          <div className="relative">
            <button
              onClick={() => setOpenEmpresa(o => !o)}
              className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <Building className="w-4 h-4" />
              <span className="max-w-32 truncate">{nomeAtual}</span>
              <ChevronDown className="w-4 h-4" />
            </button>

            {openEmpresa && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setOpenEmpresa(false)} />
                <div className="absolute right-0 mt-2 w-64 rounded-lg border bg-white shadow-lg z-20">
                  <div className="max-h-64 overflow-auto py-1">
                    {empresas.length === 0 ? (
                      <div className="px-3 py-2 text-sm text-gray-500">Sem empresas</div>
                    ) : (
                      empresas.map(e => (
                        <button
                          key={e.id}
                          className={
                            "flex items-center gap-2 w-full text-left px-3 py-2 text-sm hover:bg-gray-100 " +
                            (empresaId === e.id ? "bg-blue-50 text-blue-700 font-medium" : "")
                          }
                          onClick={() => { selecionar(e.id); setOpenEmpresa(false); }}
                        >
                          <Building className="w-4 h-4" />
                          {e.nome ?? e.id}
                        </button>
                      ))
                    )}

                    <div className="border-t my-1" />
                    <button
                      className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm hover:bg-gray-100 text-red-600"
                      onClick={() => { limparSelecao(); setOpenEmpresa(false); }}
                    >
                      <LogOut className="w-4 h-4" />
                      Limpar seleção
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Menu do Usuário */}
          <div className="relative">
            <button
              onClick={() => setOpenUser(o => !o)}
              className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <User className="w-4 h-4" />
              <span className="max-w-32 truncate">{nomeUsuario}</span>
              <ChevronDown className="w-4 h-4" />
            </button>

            {openUser && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setOpenUser(false)} />
                <div className="absolute right-0 mt-2 w-48 rounded-lg border bg-white shadow-lg z-20">
                  <div className="py-1">
                    <div className="px-3 py-2 text-sm text-gray-500 border-b">
                      {user?.email}
                    </div>
                    <Link
                      href="/configuracoes"
                      className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-gray-100"
                      onClick={() => setOpenUser(false)}
                    >
                      <User className="w-4 h-4" />
                      Configurações
                    </Link>
                    <button
                      className="flex items-center gap-2 w-full text-left px-3 py-2 text-sm hover:bg-gray-100 text-red-600"
                      onClick={() => { handleLogout(); setOpenUser(false); }}
                    >
                      <LogOut className="w-4 h-4" />
                      Sair
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
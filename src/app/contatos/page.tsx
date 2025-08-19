"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { useEmpresa } from "@/hooks/useEmpresa";

type Contato = { id: string; nome: string };

export default function ContatosPage() {
  const { empresaId } = useEmpresa();
  const [list, setList] = useState<Contato[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // criação
  const [nome, setNome] = useState("");

  // edição
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNome, setEditNome] = useState("");

  const load = useCallback(async () => {
    if (!empresaId) { setList([]); return; }
    setLoading(true);
    setErr(null);

    const { data, error } = await supabase
      .from("contatos")
      .select("id,nome", { count: "exact" })
      .eq("empresa_id", empresaId)
      .order("nome", { ascending: true });

    if (error) { setErr(error.message || error.code); setList([]); }
    else { setList((data ?? []) as Contato[]); }
    setLoading(false);
  }, [empresaId]);

  useEffect(() => { void load(); }, [load]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (!empresaId || !nome.trim()) return;
    const { error } = await supabase
      .from("contatos")
      .insert({ empresa_id: empresaId, nome: nome.trim() });
    if (error) setErr(error.message || error.code);
    else { setNome(""); await load(); }
  }

  function startEdit(c: Contato) {
    setEditingId(c.id);
    setEditNome(c.nome);
  }

  async function saveEdit() {
    if (!empresaId || !editingId || !editNome.trim()) return;
    const { error } = await supabase
      .from("contatos")
      .update({ nome: editNome.trim() })
      .eq("id", editingId)
      .eq("empresa_id", empresaId);
    if (error) setErr(error.message || error.code);
    else { setEditingId(null); setEditNome(""); await load(); }
  }

  function cancelEdit() {
    setEditingId(null);
    setEditNome("");
  }

  async function remove(id: string, nome: string) {
    if (!empresaId) return;
    if (!window.confirm('Excluir contato "' + nome + '"?')) return;
    const { error } = await supabase
      .from("contatos")
      .delete()
      .eq("id", id)
      .eq("empresa_id", empresaId);
    if (error) setErr(error.message || error.code);
    else await load();
  }

  return (
    <main className="p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Contatos</h1>

      <form onSubmit={onCreate} className="flex gap-2 items-center">
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Nome do contato"
          className="border rounded px-3 py-2 text-sm"
        />
        <button type="submit" className="px-3 py-2 text-sm border rounded bg-gray-50 hover:bg-gray-100">
          Adicionar
        </button>
      </form>

      {err ? (
        <div className="rounded border border-red-200 bg-red-50 p-4 text-red-700">
          Erro: {err} <button className="underline" onClick={() => load()}>Tentar novamente</button>
        </div>
      ) : loading ? (
        <div>Carregando…</div>
      ) : (
        <ul className="space-y-2">
          {list.map((c) => (
            <li key={c.id} className="flex items-center gap-2">
              {editingId === c.id ? (
                <>
                  <input
                    value={editNome}
                    onChange={(e) => setEditNome(e.target.value)}
                    className="border rounded px-2 py-1 text-sm"
                  />
                  <button onClick={saveEdit} className="text-sm px-2 py-1 border rounded bg-gray-50 hover:bg-gray-100">Salvar</button>
                  <button onClick={cancelEdit} className="text-sm px-2 py-1 border rounded">Cancelar</button>
                </>
              ) : (
                <>
                  <span>{c.nome}</span>
                  <button onClick={() => startEdit(c)} className="text-sm px-2 py-1 border rounded">Editar</button>
                  <button onClick={() => remove(c.id, c.nome)} className="text-sm px-2 py-1 border rounded text-red-600">Excluir</button>
                </>
              )}
            </li>
          ))}
          {list.length === 0 && <li className="text-gray-500">Nenhum contato.</li>}
        </ul>
      )}

      <Link href="/dashboard" className="underline">Voltar ao dashboard</Link>
    </main>
  );
}
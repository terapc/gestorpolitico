"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { useEmpresa } from "@/hooks/useEmpresa";

type Campanha = { id: string; titulo: string; descricao: string | null };

export default function CampanhasPage() {
  const { empresaId } = useEmpresa();
  const [list, setList] = useState<Campanha[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // criação
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");

  // edição
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitulo, setEditTitulo] = useState("");
  const [editDescricao, setEditDescricao] = useState("");

  const load = useCallback(async () => {
    if (!empresaId) { setList([]); return; }
    setLoading(true); setErr(null);
    const { data, error } = await supabase
      .from("campanhas")
      .select("id,titulo,descricao")
      .eq("empresa_id", empresaId)
      .order("criada_em", { ascending: false });
    if (error) { setErr(error.message || error.code); setList([]); }
    else { setList((data ?? []) as Campanha[]); }
    setLoading(false);
  }, [empresaId]);

  useEffect(() => { void load(); }, [load]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (!empresaId || !titulo.trim()) return;
    const { error } = await supabase
      .from("campanhas")
      .insert({ empresa_id: empresaId, titulo: titulo.trim(), descricao: descricao.trim() || null });
    if (error) setErr(error.message || error.code);
    else { setTitulo(""); setDescricao(""); await load(); }
  }

  function startEdit(c: Campanha) {
    setEditingId(c.id);
    setEditTitulo(c.titulo);
    setEditDescricao(c.descricao ?? "");
  }

  async function saveEdit() {
    if (!empresaId || !editingId || !editTitulo.trim()) return;
    const { error } = await supabase
      .from("campanhas")
      .update({ titulo: editTitulo.trim(), descricao: editDescricao.trim() || null })
      .eq("id", editingId)
      .eq("empresa_id", empresaId);
    if (error) setErr(error.message || error.code);
    else { setEditingId(null); setEditTitulo(""); setEditDescricao(""); await load(); }
  }

  function cancelEdit() {
    setEditingId(null);
    setEditTitulo(""); setEditDescricao("");
  }

  async function remove(id: string, titulo: string) {
    if (!empresaId) return;
    if (!window.confirm('Excluir campanha "' + titulo + '"?')) return;
    const { error } = await supabase
      .from("campanhas")
      .delete()
      .eq("id", id)
      .eq("empresa_id", empresaId);
    if (error) setErr(error.message || error.code);
    else await load();
  }

  return (
    <main className="p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Campanhas</h1>

      <form onSubmit={onCreate} className="flex flex-col gap-2 max-w-md">
        <input
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          placeholder="Título da campanha"
          className="border rounded px-3 py-2 text-sm"
        />
        <textarea
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Descrição (opcional)"
          className="border rounded px-3 py-2 text-sm"
          rows={3}
        />
        <button type="submit" className="px-3 py-2 text-sm border rounded bg-gray-50 hover:bg-gray-100 self-start">
          Criar campanha
        </button>
      </form>

      {err ? (
        <div className="rounded border border-red-200 bg-red-50 p-4 text-red-700">
          Erro: {err} <button className="underline" onClick={() => load()}>Tentar novamente</button>
        </div>
      ) : loading ? (
        <div>Carregando…</div>
      ) : (
        <ul className="space-y-3">
          {list.map((c) => (
            <li key={c.id} className="border rounded p-3">
              {editingId === c.id ? (
                <div className="space-y-2">
                  <input
                    value={editTitulo}
                    onChange={(e) => setEditTitulo(e.target.value)}
                    className="border rounded px-2 py-1 text-sm w-full"
                    placeholder="Título"
                  />
                  <textarea
                    value={editDescricao}
                    onChange={(e) => setEditDescricao(e.target.value)}
                    className="border rounded px-2 py-1 text-sm w-full"
                    rows={2}
                    placeholder="Descrição (opcional)"
                  />
                  <div className="flex gap-2">
                    <button onClick={saveEdit} className="text-sm px-2 py-1 border rounded bg-gray-50 hover:bg-gray-100">Salvar</button>
                    <button onClick={cancelEdit} className="text-sm px-2 py-1 border rounded">Cancelar</button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <b>{c.titulo}</b>
                    {c.descricao ? <span className="opacity-70"> — {c.descricao}</span> : null}
                  </div>
                  <div className="shrink-0 space-x-2">
                    <button onClick={() => startEdit(c)} className="text-sm px-2 py-1 border rounded">Editar</button>
                    <button onClick={() => remove(c.id, c.titulo)} className="text-sm px-2 py-1 border rounded text-red-600">Excluir</button>
                  </div>
                </div>
              )}
            </li>
          ))}
          {list.length === 0 && <li className="text-gray-500">Nenhuma campanha.</li>}
        </ul>
      )}

      <Link href="/dashboard" className="underline">Voltar ao dashboard</Link>
    </main>
  );
}
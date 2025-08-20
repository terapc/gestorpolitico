"use client";

import { useState } from "react";
import { Plus, Edit, Trash2, Eye } from "lucide-react";
import { useEmpresa } from "@/hooks/useEmpresa";
import { useContatos, useDeleteContato } from "@/hooks/useContatos";
import { DataTable } from "@/components/ui/DataTable";
import { FilterBar } from "@/components/ui/FilterBar";
import { ExportButton } from "@/components/ui/ExportButton";
import { Pagination } from "@/components/ui/Pagination";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { exportToCSV, exportToJSON, exportConfigs } from "@/utils/exportUtils";
import { printContent, printConfigs } from "@/utils/printUtils";
import ContatoForm from "./components/ContatoForm";
import ContatoDetalhes from "./components/ContatoDetalhes";

export default function ContatosPage() {
  const { empresaId } = useEmpresa();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filtroNome, setFiltroNome] = useState("");
  const [filtroEmail, setFiltroEmail] = useState("");
  const [filtroTelefone, setFiltroTelefone] = useState("");
  const [filtroAtivo, setFiltroAtivo] = useState<boolean | null>(null);
  const [sortBy, setSortBy] = useState("criado_em");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  
  // Modais
  const [showForm, setShowForm] = useState(false);
  const [showDetalhes, setShowDetalhes] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    contatoId: string | null;
    contatoNome: string;
  }>({ isOpen: false, contatoId: null, contatoNome: '' });

  const { data, isLoading, error } = useContatos({
    empresaId,
    page,
    pageSize,
    filtroNome,
    filtroEmail,
    filtroTelefone,
    filtroAtivo
  });

  const deleteContato = useDeleteContato();

  const columns = [
    { key: "nome", label: "Nome", sortable: true },
    { key: "telefone", label: "Telefone" },
    { key: "email", label: "Email", sortable: true },
    { key: "cidade", label: "Cidade" },
    { 
      key: "ativo", 
      label: "Status",
      render: (value: boolean) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          value ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
        }`}>
          {value ? "Ativo" : "Inativo"}
        </span>
      )
    },
    {
      key: "actions",
      label: "Ações",
      render: (_: any, row: any) => (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleViewDetails(row.id)}
          >
            <Eye className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleEdit(row.id)}
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(row.id)}
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ];

  const filtros = [
    {
      label: "Status",
      value: filtroAtivo === null ? "" : filtroAtivo ? "ativo" : "inativo",
      onChange: (value: string) => {
        if (value === "") setFiltroAtivo(null);
        else if (value === "ativo") setFiltroAtivo(true);
        else setFiltroAtivo(false);
      },
      options: [
        { value: "", label: "Todos" },
        { value: "ativo", label: "Ativos" },
        { value: "inativo", label: "Inativos" }
      ]
    }
  ];

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("asc");
    }
  };

  const handleCreate = () => {
    setEditingId(null);
    setShowForm(true);
  };

  const handleEdit = (id: string) => {
    setEditingId(id);
    setShowForm(true);
  };

  const handleViewDetails = (id: string) => {
    setSelectedId(id);
    setShowDetalhes(true);
  };

  const handleDelete = (id: string) => {
    const contato = data?.rows?.find(c => c.id === id);
    setConfirmDialog({
      isOpen: true,
      contatoId: id,
      contatoNome: contato?.nome || 'Contato'
    });
  };

  const handleConfirmDelete = async () => {
    if (confirmDialog.contatoId) {
      await deleteContato.mutateAsync(confirmDialog.contatoId);
      setConfirmDialog({ isOpen: false, contatoId: null, contatoNome: '' });
    }
  };

  const handleExportCSV = () => {
    if (!data?.rows) return;
    exportToCSV(data.rows, exportConfigs.contatos.columns, exportConfigs.contatos.options);
  };

  const handleExportJSON = () => {
    if (!data?.rows) return;
    exportToJSON(data.rows, exportConfigs.contatos.options);
  };

  const handlePrint = () => {
    if (!data?.rows) return;
    printContent(data.rows, printConfigs.contatos.columns, printConfigs.contatos.options);
  };

  const clearFilters = () => {
    setFiltroNome("");
    setFiltroEmail("");
    setFiltroTelefone("");
    setFiltroAtivo(null);
    setPage(1);
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="rounded border border-red-200 bg-red-50 p-4 text-red-700">
          Erro ao carregar contatos: {error.message}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Contatos</h1>
          <p className="text-gray-600">Gerencie seus contatos</p>
        </div>
        <div className="flex gap-3">
          <ExportButton
            data={data?.rows || []}
            onExportCSV={handleExportCSV}
            onExportJSON={handleExportJSON}
            onPrint={handlePrint}
            exportOptions={exportConfigs.contatos.options}
            printOptions={printConfigs.contatos.options}
            disabled={!data?.rows?.length}
            showJSON
          />
          <Button onClick={handleCreate}>
            <Plus className="w-4 h-4 mr-2" />
            Novo Contato
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <div className="space-y-4">
        <FilterBar
          searchTerm={filtroNome}
          onSearchChange={setFiltroNome}
          placeholder="Buscar por nome..."
          filters={filtros}
          onClearFilters={clearFilters}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Filtrar por email..."
            value={filtroEmail}
            onChange={(e) => setFiltroEmail(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            placeholder="Filtrar por telefone..."
            value={filtroTelefone}
            onChange={(e) => setFiltroTelefone(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Tabela */}
      <DataTable
        columns={columns}
        data={data?.rows || []}
        loading={isLoading}
        sortable
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSort={handleSort}
        emptyMessage="Nenhum contato encontrado"
      />

      {/* Paginação */}
      {data && data.total > 0 && (
        <Pagination
          currentPage={page}
          totalPages={Math.ceil(data.total / pageSize)}
          pageSize={pageSize}
          totalItems={data.total}
          onPageChange={setPage}
          onPageSizeChange={(newSize) => {
            setPageSize(newSize);
            setPage(1);
          }}
        />
      )}

      {/* Modal de Formulário */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={editingId ? "Editar Contato" : "Novo Contato"}
        size="lg"
      >
        <ContatoForm
          contatoId={editingId}
          onSuccess={() => setShowForm(false)}
          onCancel={() => setShowForm(false)}
        />
      </Modal>

      {/* Modal de Detalhes */}
      <Modal
        isOpen={showDetalhes}
        onClose={() => setShowDetalhes(false)}
        title="Detalhes do Contato"
        size="lg"
      >
        <ContatoDetalhes
          contatoId={selectedId}
          onEdit={() => {
            setShowDetalhes(false);
            handleEdit(selectedId!);
          }}
          onClose={() => setShowDetalhes(false)}
        />
      </Modal>

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ isOpen: false, contatoId: null, contatoNome: '' })}
        onConfirm={handleConfirmDelete}
        title="Excluir Contato"
        message={`Tem certeza que deseja excluir o contato "${confirmDialog.contatoNome}"? Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="danger"
      />
    </div>
  );
}
"use client";

import { useState } from "react";
import { Plus, Edit, Trash2, Eye, MessageSquare } from "lucide-react";
import { useEmpresa } from "@/hooks/useEmpresa";
import { useAtendimentos, useDeleteAtendimento } from "@/hooks/useAtendimentos";
import { DataTable } from "@/components/ui/DataTable";
import { FilterBar } from "@/components/ui/FilterBar";
import { ExportButton } from "@/components/ui/ExportButton";
import { Pagination } from "@/components/ui/Pagination";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { exportToCSV, exportToJSON, exportConfigs } from "@/utils/exportUtils";
import { printContent, printConfigs } from "@/utils/printUtils";
import AtendimentoForm from "./components/AtendimentoForm";
import AtendimentoDetalhes from "./components/AtendimentoDetalhes";

export default function AtendimentosPage() {
  const { empresaId } = useEmpresa();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filtroAssunto, setFiltroAssunto] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("");
  const [filtroDataInicio, setFiltroDataInicio] = useState("");
  const [filtroDataFim, setFiltroDataFim] = useState("");
  const [sortBy, setSortBy] = useState("criado_em");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  
  // Modais
  const [showForm, setShowForm] = useState(false);
  const [showDetalhes, setShowDetalhes] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    atendimentoId: string | null;
    atendimentoAssunto: string;
  }>({ isOpen: false, atendimentoId: null, atendimentoAssunto: '' });

  const { data, isLoading, error } = useAtendimentos({
    empresaId,
    page,
    pageSize,
    filtroAssunto,
    filtroStatus,
    filtroTipo,
    filtroDataInicio,
    filtroDataFim
  });

  const deleteAtendimento = useDeleteAtendimento();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "aberto": return "blue";
      case "em_andamento": return "yellow";
      case "resolvido": return "green";
      case "fechado": return "gray";
      default: return "gray";
    }
  };

  const getTipoColor = (tipo: string) => {
    switch (tipo) {
      case "suporte": return "blue";
      case "vendas": return "green";
      case "financeiro": return "yellow";
      case "comercial": return "purple";
      default: return "gray";
    }
  };

  const columns = [
    { key: "assunto", label: "Assunto", sortable: true },
    { 
      key: "contato", 
      label: "Contato",
      render: (value: any) => value?.nome || "N/A"
    },
    { 
      key: "tipo", 
      label: "Tipo",
      render: (value: string) => (
        <StatusBadge 
          status={value} 
          color={getTipoColor(value)}
          label={value.charAt(0).toUpperCase() + value.slice(1)}
        />
      )
    },
    { 
      key: "status", 
      label: "Status",
      render: (value: string) => (
        <StatusBadge 
          status={value} 
          color={getStatusColor(value)}
          label={value.replace("_", " ").charAt(0).toUpperCase() + value.replace("_", " ").slice(1)}
        />
      )
    },
    { 
      key: "criado_em", 
      label: "Data", 
      sortable: true,
      render: (value: string) => new Date(value).toLocaleDateString("pt-BR")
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
      value: filtroStatus,
      onChange: setFiltroStatus,
      options: [
        { value: "", label: "Todos" },
        { value: "aberto", label: "Aberto" },
        { value: "em_andamento", label: "Em Andamento" },
        { value: "resolvido", label: "Resolvido" },
        { value: "fechado", label: "Fechado" }
      ]
    },
    {
      label: "Tipo",
      value: filtroTipo,
      onChange: setFiltroTipo,
      options: [
        { value: "", label: "Todos" },
        { value: "suporte", label: "Suporte" },
        { value: "vendas", label: "Vendas" },
        { value: "financeiro", label: "Financeiro" },
        { value: "comercial", label: "Comercial" }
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
    const atendimento = data?.rows?.find(a => a.id === id);
    setConfirmDialog({
      isOpen: true,
      atendimentoId: id,
      atendimentoAssunto: atendimento?.assunto || 'Atendimento'
    });
  };

  const handleConfirmDelete = async () => {
    if (confirmDialog.atendimentoId) {
      await deleteAtendimento.mutateAsync(confirmDialog.atendimentoId);
      setConfirmDialog({ isOpen: false, atendimentoId: null, atendimentoAssunto: '' });
    }
  };

  const handleExportCSV = () => {
    if (!data?.rows) return;
    exportToCSV(data.rows, exportConfigs.atendimentos.columns, exportConfigs.atendimentos.options);
  };

  const handleExportJSON = () => {
    if (!data?.rows) return;
    exportToJSON(data.rows, exportConfigs.atendimentos.options);
  };

  const handlePrint = () => {
    if (!data?.rows) return;
    printContent(data.rows, printConfigs.atendimentos.columns, printConfigs.atendimentos.options);
  };

  const clearFilters = () => {
    setFiltroAssunto("");
    setFiltroStatus("");
    setFiltroTipo("");
    setFiltroDataInicio("");
    setFiltroDataFim("");
    setPage(1);
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="rounded border border-red-200 bg-red-50 p-4 text-red-700">
          Erro ao carregar atendimentos: {error.message}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Atendimentos</h1>
          <p className="text-gray-600">Gerencie seus atendimentos e suporte</p>
        </div>
        <div className="flex gap-3">
          <ExportButton
            data={data?.rows || []}
            onExportCSV={handleExportCSV}
            onExportJSON={handleExportJSON}
            onPrint={handlePrint}
            exportOptions={exportConfigs.atendimentos.options}
            printOptions={printConfigs.atendimentos.options}
            disabled={!data?.rows?.length}
            showJSON
          />
          <Button onClick={handleCreate}>
            <Plus className="w-4 h-4 mr-2" />
            Novo Atendimento
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <div className="space-y-4">
        <FilterBar
          searchTerm={filtroAssunto}
          onSearchChange={setFiltroAssunto}
          placeholder="Buscar por assunto..."
          filters={filtros}
          onClearFilters={clearFilters}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data Início
            </label>
            <input
              type="date"
              value={filtroDataInicio}
              onChange={(e) => setFiltroDataInicio(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data Fim
            </label>
            <input
              type="date"
              value={filtroDataFim}
              onChange={(e) => setFiltroDataFim(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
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
        emptyMessage="Nenhum atendimento encontrado"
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
        title={editingId ? "Editar Atendimento" : "Novo Atendimento"}
        size="lg"
      >
        <AtendimentoForm
          atendimentoId={editingId}
          onSuccess={() => setShowForm(false)}
          onCancel={() => setShowForm(false)}
        />
      </Modal>

      {/* Modal de Detalhes */}
      <Modal
        isOpen={showDetalhes}
        onClose={() => setShowDetalhes(false)}
        title="Detalhes do Atendimento"
        size="xl"
      >
        <AtendimentoDetalhes
          atendimentoId={selectedId}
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
        onClose={() => setConfirmDialog({ isOpen: false, atendimentoId: null, atendimentoAssunto: '' })}
        onConfirm={handleConfirmDelete}
        title="Excluir Atendimento"
        message={`Tem certeza que deseja excluir o atendimento "${confirmDialog.atendimentoAssunto}"? Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="danger"
      />
    </div>
  );
}
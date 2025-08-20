"use client";

import { useState } from "react";
import { Plus, Edit, Trash2, Eye, Calendar, Clock } from "lucide-react";
import { useEmpresa } from "@/hooks/useEmpresa";
import { useAgenda, useDeleteEventoAgenda } from "@/hooks/useAgenda";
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
import EventoForm from "./components/EventoForm";
import EventoDetalhes from "./components/EventoDetalhes";

export default function AgendaPage() {
  const { empresaId } = useEmpresa();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [filtroTitulo, setFiltroTitulo] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");
  const [filtroDataInicio, setFiltroDataInicio] = useState("");
  const [filtroDataFim, setFiltroDataFim] = useState("");
  const [sortBy, setSortBy] = useState("data_inicio");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  
  // Modais
  const [showForm, setShowForm] = useState(false);
  const [showDetalhes, setShowDetalhes] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    eventoId: string | null;
    eventoTitulo: string;
  }>({ isOpen: false, eventoId: null, eventoTitulo: '' });

  const { data, isLoading, error } = useAgenda({
    empresaId,
    page,
    pageSize,
    filtroTitulo,
    filtroTipo,
    filtroStatus,
    filtroDataInicio,
    filtroDataFim
  });

  const deleteEvento = useDeleteEventoAgenda();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "agendado": return "blue";
      case "em_andamento": return "yellow";
      case "concluido": return "green";
      case "cancelado": return "red";
      default: return "gray";
    }
  };

  const getTipoColor = (tipo: string) => {
    switch (tipo) {
      case "reuniao": return "blue";
      case "ligacao": return "green";
      case "visita": return "purple";
      case "evento": return "orange";
      default: return "gray";
    }
  };

  const columns = [
    { key: "titulo", label: "Título", sortable: true },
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
      key: "data_inicio", 
      label: "Data/Hora", 
      sortable: true,
      render: (value: string, row: any) => (
        <div className="flex flex-col">
          <span className="text-sm font-medium">
            {new Date(value).toLocaleDateString("pt-BR")}
          </span>
          <span className="text-xs text-gray-500">
            {new Date(value).toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit' })}
            {row.data_fim && (
              <> - {new Date(row.data_fim).toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit' })}</>
            )}
          </span>
        </div>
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
      label: "Tipo",
      value: filtroTipo,
      onChange: setFiltroTipo,
      options: [
        { value: "", label: "Todos" },
        { value: "reuniao", label: "Reunião" },
        { value: "ligacao", label: "Ligação" },
        { value: "visita", label: "Visita" },
        { value: "evento", label: "Evento" }
      ]
    },
    {
      label: "Status",
      value: filtroStatus,
      onChange: setFiltroStatus,
      options: [
        { value: "", label: "Todos" },
        { value: "agendado", label: "Agendado" },
        { value: "em_andamento", label: "Em Andamento" },
        { value: "concluido", label: "Concluído" },
        { value: "cancelado", label: "Cancelado" }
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
    const evento = data?.rows?.find(e => e.id === id);
    setConfirmDialog({
      isOpen: true,
      eventoId: id,
      eventoTitulo: evento?.titulo || 'Evento'
    });
  };

  const handleConfirmDelete = async () => {
    if (confirmDialog.eventoId) {
      await deleteEvento.mutateAsync(confirmDialog.eventoId);
      setConfirmDialog({ isOpen: false, eventoId: null, eventoTitulo: '' });
    }
  };

  const handleExportCSV = () => {
    if (!data?.rows) return;
    exportToCSV(data.rows, exportConfigs.agenda.columns, exportConfigs.agenda.options);
  };

  const handleExportJSON = () => {
    if (!data?.rows) return;
    exportToJSON(data.rows, exportConfigs.agenda.options);
  };

  const handlePrint = () => {
    if (!data?.rows) return;
    printContent(data.rows, printConfigs.agenda.columns, printConfigs.agenda.options);
  };

  const clearFilters = () => {
    setFiltroTitulo("");
    setFiltroTipo("");
    setFiltroStatus("");
    setFiltroDataInicio("");
    setFiltroDataFim("");
    setPage(1);
  };

  if (error) {
    return (
      <div className="p-6">
        <div className="rounded border border-red-200 bg-red-50 p-4 text-red-700">
          Erro ao carregar agenda: {error.message}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Agenda</h1>
          <p className="text-gray-600">Gerencie seus compromissos e eventos</p>
        </div>
        <div className="flex gap-3">
          <ExportButton
            data={data?.rows || []}
            onExportCSV={handleExportCSV}
            onExportJSON={handleExportJSON}
            onPrint={handlePrint}
            exportOptions={exportConfigs.agenda.options}
            printOptions={printConfigs.agenda.options}
            disabled={!data?.rows?.length}
            showJSON
          />
          <Button onClick={handleCreate}>
            <Plus className="w-4 h-4 mr-2" />
            Novo Evento
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <div className="space-y-4">
        <FilterBar
          searchTerm={filtroTitulo}
          onSearchChange={setFiltroTitulo}
          placeholder="Buscar por título..."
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
        emptyMessage="Nenhum evento encontrado"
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
        title={editingId ? "Editar Evento" : "Novo Evento"}
        size="lg"
      >
        <EventoForm
          eventoId={editingId}
          onSuccess={() => setShowForm(false)}
          onCancel={() => setShowForm(false)}
        />
      </Modal>

      {/* Modal de Detalhes */}
      <Modal
        isOpen={showDetalhes}
        onClose={() => setShowDetalhes(false)}
        title="Detalhes do Evento"
        size="xl"
      >
        <EventoDetalhes
          eventoId={selectedId}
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
        onClose={() => setConfirmDialog({ isOpen: false, eventoId: null, eventoTitulo: '' })}
        onConfirm={handleConfirmDelete}
        title="Excluir Evento"
        message={`Tem certeza que deseja excluir o evento "${confirmDialog.eventoTitulo}"? Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="danger"
      />
    </div>
  );
}
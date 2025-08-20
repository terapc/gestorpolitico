"use client";

import { useState } from "react";
import { BarChart3, FileText, Download, Calendar, Users, Phone, TrendingUp, Filter } from "lucide-react";
import { useRelatorioContatos, useRelatorioAtendimentos, useRelatorioAgenda } from "@/hooks/useRelatorios";
import { useEmpresa } from "@/hooks/useEmpresa";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ExportButton } from "@/components/ui/ExportButton";
import RelatorioDetalhes from "./components/RelatorioDetalhes";
import FiltrosRelatorio from "./components/FiltrosRelatorio";
import { exportToCSV, exportToJSON, generateSummaryReport } from "@/utils/exportUtils";
import { printContent } from "@/utils/printUtils";

type TipoRelatorio = "contatos" | "atendimentos" | "agenda" | "geral";

interface FiltrosData {
  dataInicio: string;
  dataFim: string;
  status?: string;
  tipo?: string;
}

export default function RelatoriosPage() {
  const { empresaId } = useEmpresa();
  const [tipoRelatorio, setTipoRelatorio] = useState<TipoRelatorio>("geral");
  const [filtros, setFiltros] = useState<FiltrosData>({
    dataInicio: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    dataFim: new Date().toISOString().split('T')[0]
  });
  const [showDetalhes, setShowDetalhes] = useState(false);
  const [showFiltros, setShowFiltros] = useState(false);

  // Usar hooks específicos baseados no tipo de relatório
  const { data: contatosData, isLoading: contatosLoading } = useRelatorioContatos(tipoRelatorio === 'contatos' ? empresaId : null);
  const { data: atendimentosData, isLoading: atendimentosLoading } = useRelatorioAtendimentos(tipoRelatorio === 'atendimentos' ? empresaId : null);
  const { data: agendaData, isLoading: agendaLoading } = useRelatorioAgenda(tipoRelatorio === 'agenda' ? empresaId : null);

  // Combinar dados baseado no tipo selecionado
  const relatorioData = tipoRelatorio === 'contatos' ? { resumo: contatosData ? Object.entries(contatosData).map(([key, value]) => ({ label: key.replace('_', ' '), valor: value })) : [], detalhes: [] } :
                      tipoRelatorio === 'atendimentos' ? { resumo: atendimentosData ? Object.entries(atendimentosData).map(([key, value]) => ({ label: key.replace('_', ' '), valor: value })) : [], detalhes: [] } :
                      tipoRelatorio === 'agenda' ? { resumo: agendaData ? Object.entries(agendaData).map(([key, value]) => ({ label: key.replace('_', ' '), valor: value })) : [], detalhes: [] } :
                      { resumo: [], detalhes: [] };
  
  const isLoading = contatosLoading || atendimentosLoading || agendaLoading;

  const tiposRelatorio = [
    {
      id: "geral" as TipoRelatorio,
      titulo: "Relatório Geral",
      descricao: "Visão geral de todos os módulos",
      icon: BarChart3,
      color: "bg-blue-500"
    },
    {
      id: "contatos" as TipoRelatorio,
      titulo: "Relatório de Contatos",
      descricao: "Análise detalhada dos contatos",
      icon: Users,
      color: "bg-green-500"
    },
    {
      id: "atendimentos" as TipoRelatorio,
      titulo: "Relatório de Atendimentos",
      descricao: "Estatísticas de atendimentos",
      icon: Phone,
      color: "bg-orange-500"
    },
    {
      id: "agenda" as TipoRelatorio,
      titulo: "Relatório de Agenda",
      descricao: "Análise de eventos e compromissos",
      icon: Calendar,
      color: "bg-purple-500"
    }
  ];

  const handleExportCSV = () => {
    if (!relatorioData) return;

    const csvData = relatorioData.detalhes?.map(item => ({
      ...item,
      data_criacao: new Date(item.created_at).toLocaleDateString('pt-BR')
    })) || [];

    const filename = `relatorio_${tipoRelatorio}_${new Date().toISOString().split('T')[0]}`;
    
    exportToCSV(csvData, filename, {
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'titulo', label: 'Título' },
        { key: 'descricao', label: 'Descrição' },
        { key: 'valor', label: 'Valor', formatter: 'currency' },
        { key: 'data_criacao', label: 'Data de Criação' },
        { key: 'status', label: 'Status' }
      ]
    });
  };

  const handleExportJSON = () => {
    if (!relatorioData) return;

    const jsonData = relatorioData.detalhes?.map(item => ({
      ...item,
      data_criacao: new Date(item.created_at).toLocaleDateString('pt-BR')
    })) || [];

    const filename = `relatorio_${tipoRelatorio}_${new Date().toISOString().split('T')[0]}`;
    
    exportToJSON(jsonData, filename);
  };

  const handlePrint = () => {
    if (!relatorioData) return;

    const printData = relatorioData.detalhes?.map(item => ({
      ...item,
      data_criacao: new Date(item.created_at).toLocaleDateString('pt-BR')
    })) || [];

    printContent(printData, {
      title: `Relatório ${tiposRelatorio.find(t => t.id === tipoRelatorio)?.titulo}`,
      subtitle: `Período: ${new Date(filtros.dataInicio).toLocaleDateString('pt-BR')} - ${new Date(filtros.dataFim).toLocaleDateString('pt-BR')}`,
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'titulo', label: 'Título' },
        { key: 'descricao', label: 'Descrição' },
        { key: 'valor', label: 'Valor', formatter: 'currency' },
        { key: 'data_criacao', label: 'Data de Criação' },
        { key: 'status', label: 'Status' }
      ]
    });
  };

  const aplicarFiltros = (novosFiltros: FiltrosData) => {
    setFiltros(novosFiltros);
    setShowFiltros(false);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600">Análise e estatísticas dos seus dados</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={() => setShowFiltros(true)}
            className="flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            Filtros
          </Button>
          <ExportButton
            data={relatorioData?.detalhes || []}
            onExportCSV={handleExportCSV}
            onExportJSON={handleExportJSON}
            onPrint={handlePrint}
            disabled={!relatorioData || isLoading}
            showJSON={true}
          />
        </div>
      </div>

      {/* Filtros Aplicados */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>Período: {new Date(filtros.dataInicio).toLocaleDateString('pt-BR')} - {new Date(filtros.dataFim).toLocaleDateString('pt-BR')}</span>
          </div>
          {filtros.status && (
            <div className="flex items-center gap-2">
              <span>Status: {filtros.status}</span>
            </div>
          )}
          {filtros.tipo && (
            <div className="flex items-center gap-2">
              <span>Tipo: {filtros.tipo}</span>
            </div>
          )}
        </div>
      </div>

      {/* Seleção de Tipo de Relatório */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {tiposRelatorio.map((tipo) => {
          const Icon = tipo.icon;
          const isSelected = tipoRelatorio === tipo.id;
          
          return (
            <button
              key={tipo.id}
              onClick={() => setTipoRelatorio(tipo.id)}
              className={`p-4 rounded-lg border-2 transition-all text-left ${
                isSelected
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`p-2 rounded-lg ${tipo.color} text-white`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-medium text-gray-900">{tipo.titulo}</h3>
              </div>
              <p className="text-sm text-gray-600">{tipo.descricao}</p>
            </button>
          );
        })}
      </div>

      {/* Dashboard de Estatísticas */}
      {isLoading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : relatorioData ? (
        <div className="space-y-6">
          {/* Cards de Resumo */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatorioData.resumo?.map((item, index) => (
              <div key={index} className="bg-white p-6 rounded-lg border border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{item.label}</p>
                    <p className="text-2xl font-bold text-gray-900">{item.valor}</p>
                    {item.variacao && (
                      <div className={`flex items-center gap-1 text-sm ${
                        item.variacao > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        <TrendingUp className="w-3 h-3" />
                        {item.variacao > 0 ? '+' : ''}{item.variacao}%
                      </div>
                    )}
                  </div>
                  {item.icon && (
                    <div className="p-3 bg-gray-100 rounded-lg">
                      <item.icon className="w-6 h-6 text-gray-600" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Gráficos e Tabelas */}
          {relatorioData.graficos && relatorioData.graficos.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {relatorioData.graficos.map((grafico, index) => (
                <div key={index} className="bg-white p-6 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">{grafico.titulo}</h3>
                  <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                    <p className="text-gray-500">Gráfico: {grafico.tipo}</p>
                    {/* Aqui seria implementado o componente de gráfico real */}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Botão para Ver Detalhes */}
          {relatorioData.detalhes && relatorioData.detalhes.length > 0 && (
            <div className="flex justify-center">
              <Button
                onClick={() => setShowDetalhes(true)}
                className="flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                Ver Detalhes Completos
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="text-center py-12">
          <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Nenhum dado encontrado para o período selecionado</p>
        </div>
      )}

      {/* Modal de Detalhes */}
      <Modal
        isOpen={showDetalhes}
        onClose={() => setShowDetalhes(false)}
        title={`Detalhes - ${tiposRelatorio.find(t => t.id === tipoRelatorio)?.titulo}`}
        size="xl"
      >
        <RelatorioDetalhes
          tipo={tipoRelatorio}
          dados={relatorioData?.detalhes || []}
          filtros={filtros}
          onClose={() => setShowDetalhes(false)}
        />
      </Modal>

      {/* Modal de Filtros */}
      <Modal
        isOpen={showFiltros}
        onClose={() => setShowFiltros(false)}
        title="Filtros de Relatório"
      >
        <FiltrosRelatorio
          tipo={tipoRelatorio}
          filtrosAtuais={filtros}
          onAplicar={aplicarFiltros}
          onCancelar={() => setShowFiltros(false)}
        />
      </Modal>
    </div>
  );
}
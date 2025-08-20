"use client";

import { useState } from "react";
import { Search, Download, Printer, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DataTable } from "@/components/ui/DataTable";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/StatusBadge";

type TipoRelatorio = "contatos" | "atendimentos" | "agenda" | "geral";

interface FiltrosData {
  dataInicio: string;
  dataFim: string;
  status?: string;
  tipo?: string;
}

interface RelatorioDetalhesProps {
  tipo: TipoRelatorio;
  dados: any[];
  filtros: FiltrosData;
  onClose: () => void;
}

const ITEMS_PER_PAGE = 10;

export default function RelatorioDetalhes({ tipo, dados, filtros, onClose }: RelatorioDetalhesProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<string>("");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Filtrar dados baseado na busca
  const dadosFiltrados = dados.filter(item => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return Object.values(item).some(value => 
      value?.toString().toLowerCase().includes(searchLower)
    );
  });

  // Ordenar dados
  const dadosOrdenados = [...dadosFiltrados].sort((a, b) => {
    if (!sortField) return 0;
    
    const aValue = a[sortField];
    const bValue = b[sortField];
    
    if (aValue < bValue) return sortDirection === "asc" ? -1 : 1;
    if (aValue > bValue) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  // Paginação
  const totalPages = Math.ceil(dadosOrdenados.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const dadosPaginados = dadosOrdenados.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      [getHeaders().join(","), ...dadosOrdenados.map(item => getRowData(item).join(","))]
        .join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `relatorio_${tipo}_detalhado.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Relatório ${tipo.charAt(0).toUpperCase() + tipo.slice(1)} - Detalhado</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #f2f2f2; }
              .header { margin-bottom: 20px; }
              .filters { background-color: #f9f9f9; padding: 10px; margin-bottom: 20px; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Relatório ${tipo.charAt(0).toUpperCase() + tipo.slice(1)} - Detalhado</h1>
              <p>Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</p>
            </div>
            <div class="filters">
              <strong>Filtros Aplicados:</strong><br>
              Período: ${new Date(filtros.dataInicio).toLocaleDateString('pt-BR')} - ${new Date(filtros.dataFim).toLocaleDateString('pt-BR')}<br>
              ${filtros.status ? `Status: ${filtros.status}<br>` : ''}
              ${filtros.tipo ? `Tipo: ${filtros.tipo}<br>` : ''}
              Total de registros: ${dadosOrdenados.length}
            </div>
            <table>
              <thead>
                <tr>${getHeaders().map(header => `<th>${header}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${dadosOrdenados.map(item => 
                  `<tr>${getRowData(item).map(cell => `<td>${cell}</td>`).join('')}</tr>`
                ).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const getHeaders = (): string[] => {
    switch (tipo) {
      case "contatos":
        return ["Nome", "Telefone", "Email", "Cidade", "Status", "Data Criação"];
      case "atendimentos":
        return ["Assunto", "Tipo", "Status", "Prioridade", "Contato", "Data Criação", "Data Vencimento"];
      case "agenda":
        return ["Título", "Tipo", "Status", "Data Início", "Data Fim", "Contato", "Local"];
      default:
        return ["ID", "Descrição", "Status", "Data Criação"];
    }
  };

  const getRowData = (item: any): string[] => {
    switch (tipo) {
      case "contatos":
        return [
          item.nome || "-",
          item.telefone || "-",
          item.email || "-",
          item.cidade || "-",
          item.status || "-",
          new Date(item.created_at).toLocaleDateString('pt-BR')
        ];
      case "atendimentos":
        return [
          item.assunto || "-",
          item.tipo || "-",
          item.status || "-",
          item.prioridade || "-",
          item.contato?.nome || "-",
          new Date(item.created_at).toLocaleDateString('pt-BR'),
          item.data_vencimento ? new Date(item.data_vencimento).toLocaleDateString('pt-BR') : "-"
        ];
      case "agenda":
        return [
          item.titulo || "-",
          item.tipo || "-",
          item.status || "-",
          new Date(item.data_inicio).toLocaleDateString('pt-BR'),
          item.data_fim ? new Date(item.data_fim).toLocaleDateString('pt-BR') : "-",
          item.contato?.nome || "-",
          item.local || "-"
        ];
      default:
        return [
          item.id || "-",
          item.descricao || item.titulo || item.nome || "-",
          item.status || "-",
          new Date(item.created_at).toLocaleDateString('pt-BR')
        ];
    }
  };

  const renderTableRow = (item: any, index: number) => {
    switch (tipo) {
      case "contatos":
        return (
          <tr key={item.id || index} className="hover:bg-gray-50">
            <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.nome}</td>
            <td className="px-4 py-3 text-sm text-gray-600">{item.telefone || "-"}</td>
            <td className="px-4 py-3 text-sm text-gray-600">{item.email || "-"}</td>
            <td className="px-4 py-3 text-sm text-gray-600">{item.cidade || "-"}</td>
            <td className="px-4 py-3">
              <StatusBadge 
                status={item.status} 
                label={item.status === 'ativo' ? 'Ativo' : 'Inativo'}
                color={item.status === 'ativo' ? 'green' : 'red'}
              />
            </td>
            <td className="px-4 py-3 text-sm text-gray-600">
              {new Date(item.created_at).toLocaleDateString('pt-BR')}
            </td>
          </tr>
        );
      case "atendimentos":
        return (
          <tr key={item.id || index} className="hover:bg-gray-50">
            <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.assunto}</td>
            <td className="px-4 py-3 text-sm text-gray-600">{item.tipo}</td>
            <td className="px-4 py-3">
              <StatusBadge 
                status={item.status} 
                label={item.status}
                color={item.status === 'concluido' ? 'green' : item.status === 'em_andamento' ? 'yellow' : 'blue'}
              />
            </td>
            <td className="px-4 py-3 text-sm text-gray-600">{item.prioridade}</td>
            <td className="px-4 py-3 text-sm text-gray-600">{item.contato?.nome || "-"}</td>
            <td className="px-4 py-3 text-sm text-gray-600">
              {new Date(item.created_at).toLocaleDateString('pt-BR')}
            </td>
            <td className="px-4 py-3 text-sm text-gray-600">
              {item.data_vencimento ? new Date(item.data_vencimento).toLocaleDateString('pt-BR') : "-"}
            </td>
          </tr>
        );
      case "agenda":
        return (
          <tr key={item.id || index} className="hover:bg-gray-50">
            <td className="px-4 py-3 text-sm font-medium text-gray-900">{item.titulo}</td>
            <td className="px-4 py-3 text-sm text-gray-600">{item.tipo}</td>
            <td className="px-4 py-3">
              <StatusBadge 
                status={item.status} 
                label={item.status}
                color={item.status === 'concluido' ? 'green' : item.status === 'em_andamento' ? 'yellow' : 'blue'}
              />
            </td>
            <td className="px-4 py-3 text-sm text-gray-600">
              {new Date(item.data_inicio).toLocaleDateString('pt-BR')}
            </td>
            <td className="px-4 py-3 text-sm text-gray-600">
              {item.data_fim ? new Date(item.data_fim).toLocaleDateString('pt-BR') : "-"}
            </td>
            <td className="px-4 py-3 text-sm text-gray-600">{item.contato?.nome || "-"}</td>
            <td className="px-4 py-3 text-sm text-gray-600">{item.local || "-"}</td>
          </tr>
        );
      default:
        return (
          <tr key={item.id || index} className="hover:bg-gray-50">
            <td className="px-4 py-3 text-sm text-gray-600">{item.id}</td>
            <td className="px-4 py-3 text-sm font-medium text-gray-900">
              {item.descricao || item.titulo || item.nome}
            </td>
            <td className="px-4 py-3">
              <StatusBadge status={item.status} label={item.status} />
            </td>
            <td className="px-4 py-3 text-sm text-gray-600">
              {new Date(item.created_at).toLocaleDateString('pt-BR')}
            </td>
          </tr>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho com ações */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-lg font-medium text-gray-900">
            {dados.length} registro{dados.length !== 1 ? 's' : ''} encontrado{dados.length !== 1 ? 's' : ''}
          </h3>
          <p className="text-sm text-gray-600">
            Período: {new Date(filtros.dataInicio).toLocaleDateString('pt-BR')} - {new Date(filtros.dataFim).toLocaleDateString('pt-BR')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExport}
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Exportar CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrint}
            className="flex items-center gap-2"
          >
            <Printer className="w-4 h-4" />
            Imprimir
          </Button>
        </div>
      </div>

      {/* Busca */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input
          type="text"
          placeholder="Buscar nos resultados..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Tabela */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {getHeaders().map((header, index) => (
                  <th
                    key={index}
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort(header.toLowerCase().replace(' ', '_'))}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {dadosPaginados.map((item, index) => renderTableRow(item, index))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Paginação */}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      )}

      {/* Botão de fechar */}
      <div className="flex justify-end pt-4 border-t border-gray-200">
        <Button variant="outline" onClick={onClose}>
          Fechar
        </Button>
      </div>
    </div>
  );
}
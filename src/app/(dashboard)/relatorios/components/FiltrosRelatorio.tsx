"use client";

import { useState, useEffect } from "react";
import { Calendar, Filter, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";

type TipoRelatorio = "contatos" | "atendimentos" | "agenda" | "geral";

interface FiltrosData {
  dataInicio: string;
  dataFim: string;
  status?: string;
  tipo?: string;
}

interface FiltrosRelatorioProps {
  tipo: TipoRelatorio;
  filtrosAtuais: FiltrosData;
  onAplicar: (filtros: FiltrosData) => void;
  onCancelar: () => void;
}

const statusOptions = {
  contatos: [
    { value: "ativo", label: "Ativo" },
    { value: "inativo", label: "Inativo" }
  ],
  atendimentos: [
    { value: "pendente", label: "Pendente" },
    { value: "em_andamento", label: "Em Andamento" },
    { value: "concluido", label: "Concluído" },
    { value: "cancelado", label: "Cancelado" }
  ],
  agenda: [
    { value: "agendado", label: "Agendado" },
    { value: "em_andamento", label: "Em Andamento" },
    { value: "concluido", label: "Concluído" },
    { value: "cancelado", label: "Cancelado" }
  ],
  geral: []
};

const tipoOptions = {
  contatos: [],
  atendimentos: [
    { value: "suporte", label: "Suporte" },
    { value: "vendas", label: "Vendas" },
    { value: "financeiro", label: "Financeiro" },
    { value: "comercial", label: "Comercial" },
    { value: "outros", label: "Outros" }
  ],
  agenda: [
    { value: "reuniao", label: "Reunião" },
    { value: "ligacao", label: "Ligação" },
    { value: "visita", label: "Visita" },
    { value: "evento", label: "Evento" }
  ],
  geral: []
};

const periodosPreDefinidos = [
  {
    label: "Hoje",
    getValue: () => {
      const hoje = new Date().toISOString().split('T')[0];
      return { dataInicio: hoje, dataFim: hoje };
    }
  },
  {
    label: "Esta Semana",
    getValue: () => {
      const hoje = new Date();
      const primeiroDia = new Date(hoje.setDate(hoje.getDate() - hoje.getDay()));
      const ultimoDia = new Date(hoje.setDate(hoje.getDate() - hoje.getDay() + 6));
      return {
        dataInicio: primeiroDia.toISOString().split('T')[0],
        dataFim: ultimoDia.toISOString().split('T')[0]
      };
    }
  },
  {
    label: "Este Mês",
    getValue: () => {
      const hoje = new Date();
      const primeiroDia = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
      const ultimoDia = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0);
      return {
        dataInicio: primeiroDia.toISOString().split('T')[0],
        dataFim: ultimoDia.toISOString().split('T')[0]
      };
    }
  },
  {
    label: "Últimos 30 dias",
    getValue: () => {
      const hoje = new Date();
      const trintaDiasAtras = new Date(hoje.getTime() - (30 * 24 * 60 * 60 * 1000));
      return {
        dataInicio: trintaDiasAtras.toISOString().split('T')[0],
        dataFim: new Date().toISOString().split('T')[0]
      };
    }
  },
  {
    label: "Últimos 90 dias",
    getValue: () => {
      const hoje = new Date();
      const noventaDiasAtras = new Date(hoje.getTime() - (90 * 24 * 60 * 60 * 1000));
      return {
        dataInicio: noventaDiasAtras.toISOString().split('T')[0],
        dataFim: new Date().toISOString().split('T')[0]
      };
    }
  },
  {
    label: "Este Ano",
    getValue: () => {
      const hoje = new Date();
      const primeiroDia = new Date(hoje.getFullYear(), 0, 1);
      const ultimoDia = new Date(hoje.getFullYear(), 11, 31);
      return {
        dataInicio: primeiroDia.toISOString().split('T')[0],
        dataFim: ultimoDia.toISOString().split('T')[0]
      };
    }
  }
];

export default function FiltrosRelatorio({ tipo, filtrosAtuais, onAplicar, onCancelar }: FiltrosRelatorioProps) {
  const [filtros, setFiltros] = useState<FiltrosData>(filtrosAtuais);

  useEffect(() => {
    setFiltros(filtrosAtuais);
  }, [filtrosAtuais]);

  const handlePeriodoPreDefinido = (periodo: typeof periodosPreDefinidos[0]) => {
    const novasDatas = periodo.getValue();
    setFiltros(prev => ({
      ...prev,
      ...novasDatas
    }));
  };

  const handleReset = () => {
    const hoje = new Date().toISOString().split('T')[0];
    const primeiroDiaDoMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
    
    setFiltros({
      dataInicio: primeiroDiaDoMes,
      dataFim: hoje,
      status: "",
      tipo: ""
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAplicar(filtros);
  };

  const statusOptionsForType = statusOptions[tipo] || [];
  const tipoOptionsForType = tipoOptions[tipo] || [];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Períodos Pré-definidos */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          <Calendar className="w-4 h-4 inline mr-1" />
          Períodos Rápidos
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {periodosPreDefinidos.map((periodo, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handlePeriodoPreDefinido(periodo)}
              className="px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            >
              {periodo.label}
            </button>
          ))}
        </div>
      </div>

      {/* Data Personalizada */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Data de Início *
          </label>
          <input
            type="date"
            value={filtros.dataInicio}
            onChange={(e) => setFiltros(prev => ({ ...prev, dataInicio: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Data de Fim *
          </label>
          <input
            type="date"
            value={filtros.dataFim}
            onChange={(e) => setFiltros(prev => ({ ...prev, dataFim: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
      </div>

      {/* Validação de Data */}
      {filtros.dataInicio && filtros.dataFim && filtros.dataInicio > filtros.dataFim && (
        <div className="text-sm text-red-600 bg-red-50 p-2 rounded-md">
          A data de início não pode ser posterior à data de fim.
        </div>
      )}

      {/* Filtro de Status */}
      {statusOptionsForType.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            value={filtros.status || ""}
            onChange={(e) => setFiltros(prev => ({ ...prev, status: e.target.value || undefined }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Todos os status</option>
            {statusOptionsForType.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Filtro de Tipo */}
      {tipoOptionsForType.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipo
          </label>
          <select
            value={filtros.tipo || ""}
            onChange={(e) => setFiltros(prev => ({ ...prev, tipo: e.target.value || undefined }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Todos os tipos</option>
            {tipoOptionsForType.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Resumo dos Filtros */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Resumo dos Filtros:</h4>
        <div className="space-y-1 text-sm text-gray-600">
          <div>
            <strong>Período:</strong> {new Date(filtros.dataInicio).toLocaleDateString('pt-BR')} - {new Date(filtros.dataFim).toLocaleDateString('pt-BR')}
          </div>
          {filtros.status && (
            <div>
              <strong>Status:</strong> {statusOptionsForType.find(s => s.value === filtros.status)?.label || filtros.status}
            </div>
          )}
          {filtros.tipo && (
            <div>
              <strong>Tipo:</strong> {tipoOptionsForType.find(t => t.value === filtros.tipo)?.label || filtros.tipo}
            </div>
          )}
        </div>
      </div>

      {/* Botões */}
      <div className="flex justify-between pt-4 border-t border-gray-200">
        <Button
          type="button"
          variant="outline"
          onClick={handleReset}
          className="flex items-center gap-2"
        >
          <RotateCcw className="w-4 h-4" />
          Limpar Filtros
        </Button>
        
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onCancelar}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={!filtros.dataInicio || !filtros.dataFim || filtros.dataInicio > filtros.dataFim}
            className="flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            Aplicar Filtros
          </Button>
        </div>
      </div>
    </form>
  );
}
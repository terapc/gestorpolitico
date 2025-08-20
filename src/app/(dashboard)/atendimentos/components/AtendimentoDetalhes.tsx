"use client";

import { Loader2, Edit, X, User, Calendar, Clock, AlertTriangle, MessageSquare, FileText, Eye } from "lucide-react";
import { useAtendimento } from "@/hooks/useAtendimentos";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ModalFooter } from "@/components/ui/Modal";

interface AtendimentoDetalhesProps {
  atendimentoId: string | null;
  onEdit: () => void;
  onClose: () => void;
}

export default function AtendimentoDetalhes({ atendimentoId, onEdit, onClose }: AtendimentoDetalhesProps) {
  const { data: atendimento, isLoading, error } = useAtendimento(atendimentoId, {
    enabled: !!atendimentoId
  });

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

  const getPrioridadeColor = (prioridade: string) => {
    switch (prioridade) {
      case "baixa": return "green";
      case "media": return "yellow";
      case "alta": return "orange";
      case "urgente": return "red";
      default: return "gray";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const formatDateOnly = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin" />
        <span className="ml-2">Carregando atendimento...</span>
      </div>
    );
  }

  if (error || !atendimento) {
    return (
      <div className="p-6">
        <div className="rounded border border-red-200 bg-red-50 p-4 text-red-700">
          Erro ao carregar atendimento
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="border-b border-gray-200 pb-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {atendimento.assunto}
            </h2>
            <div className="flex items-center gap-3">
              <StatusBadge 
                status={atendimento.status} 
                color={getStatusColor(atendimento.status)}
                label={atendimento.status.replace("_", " ").charAt(0).toUpperCase() + atendimento.status.replace("_", " ").slice(1)}
              />
              <StatusBadge 
                status={atendimento.tipo} 
                color={getTipoColor(atendimento.tipo)}
                label={atendimento.tipo.charAt(0).toUpperCase() + atendimento.tipo.slice(1)}
              />
              <StatusBadge 
                status={atendimento.prioridade} 
                color={getPrioridadeColor(atendimento.prioridade)}
                label={atendimento.prioridade.charAt(0).toUpperCase() + atendimento.prioridade.slice(1)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Informações Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contato */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-gray-500" />
            <h3 className="font-medium text-gray-900">Contato</h3>
          </div>
          <div className="pl-7">
            <p className="text-gray-900 font-medium">
              {atendimento.contato?.nome || "N/A"}
            </p>
            {atendimento.contato?.email && (
              <p className="text-gray-600 text-sm">
                {atendimento.contato.email}
              </p>
            )}
            {atendimento.contato?.telefone && (
              <p className="text-gray-600 text-sm">
                {atendimento.contato.telefone}
              </p>
            )}
          </div>
        </div>

        {/* Responsável */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-gray-500" />
            <h3 className="font-medium text-gray-900">Responsável</h3>
          </div>
          <div className="pl-7">
            <p className="text-gray-900">
              {atendimento.usuario?.nome || "Não atribuído"}
            </p>
            {atendimento.usuario?.email && (
              <p className="text-gray-600 text-sm">
                {atendimento.usuario.email}
              </p>
            )}
          </div>
        </div>

        {/* Datas */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gray-500" />
            <h3 className="font-medium text-gray-900">Datas</h3>
          </div>
          <div className="pl-7 space-y-2">
            <div>
              <span className="text-sm text-gray-500">Criado em:</span>
              <p className="text-gray-900">{formatDate(atendimento.criado_em)}</p>
            </div>
            {atendimento.atualizado_em && (
              <div>
                <span className="text-sm text-gray-500">Atualizado em:</span>
                <p className="text-gray-900">{formatDate(atendimento.atualizado_em)}</p>
              </div>
            )}
            {atendimento.data_vencimento && (
              <div>
                <span className="text-sm text-gray-500">Vencimento:</span>
                <p className="text-gray-900">{formatDateOnly(atendimento.data_vencimento)}</p>
              </div>
            )}
          </div>
        </div>

        {/* Prioridade */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-gray-500" />
            <h3 className="font-medium text-gray-900">Prioridade</h3>
          </div>
          <div className="pl-7">
            <StatusBadge 
              status={atendimento.prioridade} 
              color={getPrioridadeColor(atendimento.prioridade)}
              label={atendimento.prioridade.charAt(0).toUpperCase() + atendimento.prioridade.slice(1)}
            />
          </div>
        </div>
      </div>

      {/* Descrição */}
      {atendimento.descricao && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-gray-500" />
            <h3 className="font-medium text-gray-900">Descrição</h3>
          </div>
          <div className="pl-7">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-900 whitespace-pre-wrap">
                {atendimento.descricao}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Observações */}
      {atendimento.observacoes && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-gray-500" />
            <h3 className="font-medium text-gray-900">Observações</h3>
          </div>
          <div className="pl-7">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-gray-900 whitespace-pre-wrap">
                {atendimento.observacoes}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Rodapé */}
      <ModalFooter>
        <Button
          variant="outline"
          onClick={onClose}
        >
          <X className="w-4 h-4 mr-2" />
          Fechar
        </Button>
        <Button
          onClick={onEdit}
        >
          <Edit className="w-4 h-4 mr-2" />
          Editar Atendimento
        </Button>
      </ModalFooter>
    </div>
  );
}
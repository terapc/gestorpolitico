"use client";

import { Calendar, Clock, User, MapPin, FileText, Tag, AlertCircle, Edit } from "lucide-react";
import { useEventoAgenda } from "@/hooks/useAgenda";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface EventoDetalhesProps {
  eventoId: string;
  onEdit: () => void;
  onClose: () => void;
}

const tipoLabels = {
  reuniao: "Reunião",
  ligacao: "Ligação",
  visita: "Visita",
  evento: "Evento"
};

const statusConfig = {
  agendado: { label: "Agendado", color: "blue" as const },
  em_andamento: { label: "Em Andamento", color: "yellow" as const },
  concluido: { label: "Concluído", color: "green" as const },
  cancelado: { label: "Cancelado", color: "red" as const }
};

export default function EventoDetalhes({ eventoId, onEdit, onClose }: EventoDetalhesProps) {
  const { data: evento, isLoading } = useEventoAgenda(eventoId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!evento) {
    return (
      <div className="p-6 text-center">
        <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600">Evento não encontrado</p>
      </div>
    );
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('pt-BR'),
      time: date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };
  };

  const dataInicio = formatDateTime(evento.data_inicio);
  const dataFim = evento.data_fim ? formatDateTime(evento.data_fim) : null;
  const dataCriacao = evento.criado_em ? formatDateTime(evento.criado_em) : null;
  const dataAtualizacao = evento.atualizado_em ? formatDateTime(evento.atualizado_em) : null;

  const statusInfo = statusConfig[evento.status as keyof typeof statusConfig];

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="border-b border-gray-200 pb-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {evento.titulo}
            </h2>
            <div className="flex items-center gap-3">
              <StatusBadge
                status={evento.status}
                label={statusInfo.label}
                color={statusInfo.color}
              />
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                <Tag className="w-3 h-3 mr-1" />
                {tipoLabels[evento.tipo as keyof typeof tipoLabels]}
              </span>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onEdit}
            className="flex items-center gap-2"
          >
            <Edit className="w-4 h-4" />
            Editar
          </Button>
        </div>
      </div>

      {/* Informações principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Data e Hora de Início */}
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Data de Início
          </h3>
          <div className="text-sm text-gray-900">
            <div>{dataInicio.date}</div>
            <div className="flex items-center gap-1 text-gray-600">
              <Clock className="w-3 h-3" />
              {dataInicio.time}
            </div>
          </div>
        </div>

        {/* Data e Hora de Fim */}
        {dataFim && (
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Data de Fim
            </h3>
            <div className="text-sm text-gray-900">
              <div>{dataFim.date}</div>
              <div className="flex items-center gap-1 text-gray-600">
                <Clock className="w-3 h-3" />
                {dataFim.time}
              </div>
            </div>
          </div>
        )}

        {/* Contato */}
        {evento.contato && (
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <User className="w-4 h-4" />
              Contato
            </h3>
            <div className="text-sm text-gray-900">
              <div className="font-medium">{evento.contato.nome}</div>
              {evento.contato.telefone && (
                <div className="text-gray-600">{evento.contato.telefone}</div>
              )}
              {evento.contato.email && (
                <div className="text-gray-600">{evento.contato.email}</div>
              )}
            </div>
          </div>
        )}

        {/* Local */}
        {evento.local && (
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Local
            </h3>
            <p className="text-sm text-gray-900">{evento.local}</p>
          </div>
        )}
      </div>

      {/* Descrição */}
      {evento.descricao && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Descrição
          </h3>
          <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
            {evento.descricao.split('\n').map((line, index) => (
              <p key={index} className={index > 0 ? 'mt-2' : ''}>
                {line}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Observações */}
      {evento.observacoes && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-gray-700">Observações</h3>
          <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">
            {evento.observacoes.split('\n').map((line, index) => (
              <p key={index} className={index > 0 ? 'mt-2' : ''}>
                {line}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Informações do sistema */}
      <div className="border-t border-gray-200 pt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-500">
          <div>
            <span className="font-medium">Criado em:</span> {dataCriacao ? `${dataCriacao.date} às ${dataCriacao.time}` : 'N/A'}
          </div>
          <div>
            <span className="font-medium">Atualizado em:</span> {dataAtualizacao ? `${dataAtualizacao.date} às ${dataAtualizacao.time}` : 'N/A'}
          </div>
        </div>
      </div>

      {/* Botão de fechar */}
      <div className="flex justify-end pt-4 border-t border-gray-200">
        <Button variant="outline" onClick={onClose}>
          Fechar
        </Button>
      </div>
    </div>
  );
}
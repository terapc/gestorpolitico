"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Calendar, Clock, User, FileText, MapPin } from "lucide-react";
import { useEventoAgenda, useCreateEventoAgenda, useUpdateEventoAgenda } from "@/hooks/useAgenda";
import { useContatosSelect } from "@/hooks/useContatos";
import { useEmpresa } from "@/hooks/useEmpresa";
import { Button } from "@/components/ui/Button";

const eventoSchema = z.object({
  titulo: z.string().min(1, "Título é obrigatório"),
  descricao: z.string().optional(),
  tipo: z.enum(["reuniao", "ligacao", "visita", "evento"], {
    required_error: "Tipo é obrigatório"
  }),
  status: z.enum(["agendado", "em_andamento", "concluido", "cancelado"], {
    required_error: "Status é obrigatório"
  }),
  data_inicio: z.string().min(1, "Data de início é obrigatória"),
  hora_inicio: z.string().min(1, "Hora de início é obrigatória"),
  data_fim: z.string().optional(),
  hora_fim: z.string().optional(),
  contato_id: z.string().optional(),
  local: z.string().optional(),
  observacoes: z.string().optional()
});

type EventoFormData = z.infer<typeof eventoSchema>;

interface EventoFormProps {
  eventoId?: string | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function EventoForm({ eventoId, onSuccess, onCancel }: EventoFormProps) {
  const { empresaId } = useEmpresa();
  const isEditing = !!eventoId;

  const { data: evento, isLoading: loadingEvento } = useEventoAgenda(eventoId!, {
    enabled: isEditing
  });

  const { data: contatos } = useContatosSelect(empresaId);
  const createEvento = useCreateEventoAgenda();
  const updateEvento = useUpdateEventoAgenda();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    watch
  } = useForm<EventoFormData>({
    resolver: zodResolver(eventoSchema),
    defaultValues: {
      tipo: "reuniao",
      status: "agendado"
    }
  });

  const watchDataInicio = watch("data_inicio");
  const watchDataFim = watch("data_fim");

  useEffect(() => {
    if (evento && isEditing) {
      const dataInicio = new Date(evento.data_inicio);
      const dataFim = evento.data_fim ? new Date(evento.data_fim) : null;

      reset({
        titulo: evento.titulo,
        descricao: evento.descricao || "",
        tipo: evento.tipo,
        status: evento.status,
        data_inicio: dataInicio.toISOString().split('T')[0],
        hora_inicio: dataInicio.toTimeString().slice(0, 5),
        data_fim: dataFim ? dataFim.toISOString().split('T')[0] : "",
        hora_fim: dataFim ? dataFim.toTimeString().slice(0, 5) : "",
        contato_id: evento.contato_id || "",
        local: evento.local || "",
        observacoes: evento.observacoes || ""
      });
    }
  }, [evento, isEditing, reset]);

  // Auto-preencher data fim se não estiver definida
  useEffect(() => {
    if (watchDataInicio && !watchDataFim) {
      setValue("data_fim", watchDataInicio);
    }
  }, [watchDataInicio, watchDataFim, setValue]);

  const onSubmit = async (data: EventoFormData) => {
    try {
      // Combinar data e hora para criar datetime
      const dataInicioDateTime = new Date(`${data.data_inicio}T${data.hora_inicio}:00`);
      let dataFimDateTime = null;
      
      if (data.data_fim && data.hora_fim) {
        dataFimDateTime = new Date(`${data.data_fim}T${data.hora_fim}:00`);
      }

      const eventoData = {
        titulo: data.titulo,
        descricao: data.descricao || null,
        tipo: data.tipo,
        status: data.status,
        data_inicio: dataInicioDateTime.toISOString(),
        data_fim: dataFimDateTime?.toISOString() || null,
        contato_id: data.contato_id || null,
        local: data.local || null,
        observacoes: data.observacoes || null,
        empresa_id: empresaId
      };

      if (isEditing) {
        await updateEvento.mutateAsync({ id: eventoId!, data: eventoData });
      } else {
        await createEvento.mutateAsync(eventoData);
      }

      onSuccess();
    } catch (error) {
      console.error("Erro ao salvar evento:", error);
    }
  };

  if (isEditing && loadingEvento) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Título */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          <FileText className="w-4 h-4 inline mr-1" />
          Título *
        </label>
        <input
          type="text"
          {...register("titulo")}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Digite o título do evento"
        />
        {errors.titulo && (
          <p className="mt-1 text-sm text-red-600">{errors.titulo.message}</p>
        )}
      </div>

      {/* Tipo e Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipo *
          </label>
          <select
            {...register("tipo")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="reuniao">Reunião</option>
            <option value="ligacao">Ligação</option>
            <option value="visita">Visita</option>
            <option value="evento">Evento</option>
          </select>
          {errors.tipo && (
            <p className="mt-1 text-sm text-red-600">{errors.tipo.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status *
          </label>
          <select
            {...register("status")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="agendado">Agendado</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="concluido">Concluído</option>
            <option value="cancelado">Cancelado</option>
          </select>
          {errors.status && (
            <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
          )}
        </div>
      </div>

      {/* Data e Hora de Início */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Calendar className="w-4 h-4 inline mr-1" />
            Data de Início *
          </label>
          <input
            type="date"
            {...register("data_inicio")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.data_inicio && (
            <p className="mt-1 text-sm text-red-600">{errors.data_inicio.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Clock className="w-4 h-4 inline mr-1" />
            Hora de Início *
          </label>
          <input
            type="time"
            {...register("hora_inicio")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.hora_inicio && (
            <p className="mt-1 text-sm text-red-600">{errors.hora_inicio.message}</p>
          )}
        </div>
      </div>

      {/* Data e Hora de Fim */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Calendar className="w-4 h-4 inline mr-1" />
            Data de Fim
          </label>
          <input
            type="date"
            {...register("data_fim")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <Clock className="w-4 h-4 inline mr-1" />
            Hora de Fim
          </label>
          <input
            type="time"
            {...register("hora_fim")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Contato */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          <User className="w-4 h-4 inline mr-1" />
          Contato
        </label>
        <select
          {...register("contato_id")}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Selecione um contato</option>
          {contatos?.map((contato) => (
            <option key={contato.id} value={contato.id}>
              {contato.nome}
            </option>
          ))}
        </select>
      </div>

      {/* Local */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          <MapPin className="w-4 h-4 inline mr-1" />
          Local
        </label>
        <input
          type="text"
          {...register("local")}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Digite o local do evento"
        />
      </div>

      {/* Descrição */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Descrição
        </label>
        <textarea
          {...register("descricao")}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Digite a descrição do evento"
        />
      </div>

      {/* Observações */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Observações
        </label>
        <textarea
          {...register("observacoes")}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Digite observações adicionais"
        />
      </div>

      {/* Botões */}
      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Salvando...
            </div>
          ) : (
            isEditing ? "Atualizar" : "Criar"
          )}
        </Button>
      </div>
    </form>
  );
}
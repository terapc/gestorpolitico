"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Save, X } from "lucide-react";
import { useAtendimento, useCreateAtendimento, useUpdateAtendimento } from "@/hooks/useAtendimentos";
import { useContatosSelect } from "@/hooks/useContatos";
import { useEmpresa } from "@/hooks/useEmpresa";
import { Button } from "@/components/ui/Button";
import { ModalFooter } from "@/components/ui/Modal";

const atendimentoSchema = z.object({
  assunto: z.string().min(1, "Assunto é obrigatório"),
  descricao: z.string().optional(),
  tipo: z.enum(["suporte", "vendas", "financeiro", "comercial"], {
    required_error: "Tipo é obrigatório"
  }),
  status: z.enum(["aberto", "em_andamento", "resolvido", "fechado"], {
    required_error: "Status é obrigatório"
  }),
  prioridade: z.enum(["baixa", "media", "alta", "urgente"], {
    required_error: "Prioridade é obrigatória"
  }),
  contato_id: z.string().min(1, "Contato é obrigatório"),
  data_vencimento: z.string().optional(),
  observacoes: z.string().optional()
});

type AtendimentoFormData = z.infer<typeof atendimentoSchema>;

interface AtendimentoFormProps {
  atendimentoId?: string | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function AtendimentoForm({ atendimentoId, onSuccess, onCancel }: AtendimentoFormProps) {
  const { empresaId } = useEmpresa();
  const isEditing = !!atendimentoId;
  
  const { data: atendimento, isLoading: loadingAtendimento } = useAtendimento(atendimentoId, {
    enabled: isEditing
  });
  
  const { data: contatos, isLoading: loadingContatos } = useContatosSelect(empresaId);
  
  const createAtendimento = useCreateAtendimento();
  const updateAtendimento = useUpdateAtendimento();
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue
  } = useForm<AtendimentoFormData>({
    resolver: zodResolver(atendimentoSchema),
    defaultValues: {
      tipo: "suporte",
      status: "aberto",
      prioridade: "media"
    }
  });

  useEffect(() => {
    if (atendimento) {
      setValue("assunto", atendimento.assunto);
      setValue("descricao", atendimento.descricao || "");
      setValue("tipo", atendimento.tipo);
      setValue("status", atendimento.status);
      setValue("prioridade", atendimento.prioridade);
      setValue("contato_id", atendimento.contato_id);
      setValue("data_vencimento", atendimento.data_vencimento ? atendimento.data_vencimento.split('T')[0] : "");
      setValue("observacoes", atendimento.observacoes || "");
    }
  }, [atendimento, setValue]);

  const onSubmit = async (data: AtendimentoFormData) => {
    try {
      const atendimentoData = {
        ...data,
        empresa_id: empresaId!,
        data_vencimento: data.data_vencimento || null
      };

      if (isEditing) {
        await updateAtendimento.mutateAsync({
          id: atendimentoId!,
          data: atendimentoData
        });
      } else {
        await createAtendimento.mutateAsync(atendimentoData);
      }
      
      onSuccess();
    } catch (error) {
      console.error("Erro ao salvar atendimento:", error);
    }
  };

  if (isEditing && loadingAtendimento) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin" />
        <span className="ml-2">Carregando atendimento...</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Assunto */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Assunto *
          </label>
          <input
            type="text"
            {...register("assunto")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Digite o assunto do atendimento"
          />
          {errors.assunto && (
            <p className="mt-1 text-sm text-red-600">{errors.assunto.message}</p>
          )}
        </div>

        {/* Contato */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Contato *
          </label>
          <select
            {...register("contato_id")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loadingContatos}
          >
            <option value="">Selecione um contato</option>
            {contatos?.map((contato) => (
              <option key={contato.id} value={contato.id}>
                {contato.nome}
              </option>
            ))}
          </select>
          {errors.contato_id && (
            <p className="mt-1 text-sm text-red-600">{errors.contato_id.message}</p>
          )}
        </div>

        {/* Tipo */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tipo *
          </label>
          <select
            {...register("tipo")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="suporte">Suporte</option>
            <option value="vendas">Vendas</option>
            <option value="financeiro">Financeiro</option>
            <option value="comercial">Comercial</option>
          </select>
          {errors.tipo && (
            <p className="mt-1 text-sm text-red-600">{errors.tipo.message}</p>
          )}
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status *
          </label>
          <select
            {...register("status")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="aberto">Aberto</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="resolvido">Resolvido</option>
            <option value="fechado">Fechado</option>
          </select>
          {errors.status && (
            <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
          )}
        </div>

        {/* Prioridade */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Prioridade *
          </label>
          <select
            {...register("prioridade")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="baixa">Baixa</option>
            <option value="media">Média</option>
            <option value="alta">Alta</option>
            <option value="urgente">Urgente</option>
          </select>
          {errors.prioridade && (
            <p className="mt-1 text-sm text-red-600">{errors.prioridade.message}</p>
          )}
        </div>

        {/* Data de Vencimento */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Data de Vencimento
          </label>
          <input
            type="date"
            {...register("data_vencimento")}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.data_vencimento && (
            <p className="mt-1 text-sm text-red-600">{errors.data_vencimento.message}</p>
          )}
        </div>

        {/* Descrição */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Descrição
          </label>
          <textarea
            {...register("descricao")}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Descreva o atendimento em detalhes"
          />
          {errors.descricao && (
            <p className="mt-1 text-sm text-red-600">{errors.descricao.message}</p>
          )}
        </div>

        {/* Observações */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Observações
          </label>
          <textarea
            {...register("observacoes")}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Observações adicionais"
          />
          {errors.observacoes && (
            <p className="mt-1 text-sm text-red-600">{errors.observacoes.message}</p>
          )}
        </div>
      </div>

      <ModalFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          <X className="w-4 h-4 mr-2" />
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          {isEditing ? "Atualizar" : "Criar"} Atendimento
        </Button>
      </ModalFooter>
    </form>
  );
}
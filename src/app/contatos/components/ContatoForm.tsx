"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { useContato, useCreateContato, useUpdateContato } from "@/hooks/useContatos";
import { useEmpresa } from "@/hooks/useEmpresa";

const contatoSchema = z.object({
  nome: z.string().min(1, "Nome é obrigatório"),
  telefone: z.string().optional(),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  endereco: z.string().optional(),
  cidade: z.string().optional(),
  estado: z.string().optional(),
  cep: z.string().optional(),
  observacoes: z.string().optional(),
  ativo: z.boolean().default(true)
});

type ContatoFormData = z.infer<typeof contatoSchema>;

interface ContatoFormProps {
  contatoId?: string | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function ContatoForm({ contatoId, onSuccess, onCancel }: ContatoFormProps) {
  const { empresaId } = useEmpresa();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { data: contato, isLoading } = useContato(contatoId || "", {
    enabled: !!contatoId
  });
  
  const createContato = useCreateContato();
  const updateContato = useUpdateContato();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue
  } = useForm<ContatoFormData>({
    resolver: zodResolver(contatoSchema),
    defaultValues: {
      nome: "",
      telefone: "",
      email: "",
      endereco: "",
      cidade: "",
      estado: "",
      cep: "",
      observacoes: "",
      ativo: true
    }
  });
  
  useEffect(() => {
    if (contato) {
      setValue("nome", contato.nome || "");
      setValue("telefone", contato.telefone || "");
      setValue("email", contato.email || "");
      setValue("endereco", contato.endereco || "");
      setValue("cidade", contato.cidade || "");
      setValue("estado", contato.estado || "");
      setValue("cep", contato.cep || "");
      setValue("observacoes", contato.observacoes || "");
      setValue("ativo", contato.ativo ?? true);
    }
  }, [contato, setValue]);
  
  const onSubmit = async (data: ContatoFormData) => {
    if (!empresaId) return;
    
    setIsSubmitting(true);
    try {
      if (contatoId) {
        await updateContato.mutateAsync({
          id: contatoId,
          ...data
        });
      } else {
        await createContato.mutateAsync({
          ...data,
          empresa_id: empresaId
        });
      }
      onSuccess();
    } catch (error) {
      console.error("Erro ao salvar contato:", error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (isLoading && contatoId) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Nome */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nome *
          </label>
          <input
            {...register("nome")}
            type="text"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Nome completo"
          />
          {errors.nome && (
            <p className="mt-1 text-sm text-red-600">{errors.nome.message}</p>
          )}
        </div>
        
        {/* Telefone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Telefone
          </label>
          <input
            {...register("telefone")}
            type="tel"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="(11) 99999-9999"
          />
        </div>
        
        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email
          </label>
          <input
            {...register("email")}
            type="email"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="email@exemplo.com"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
          )}
        </div>
        
        {/* Endereço */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Endereço
          </label>
          <input
            {...register("endereco")}
            type="text"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Rua, número, complemento"
          />
        </div>
        
        {/* Cidade */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cidade
          </label>
          <input
            {...register("cidade")}
            type="text"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Cidade"
          />
        </div>
        
        {/* Estado */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Estado
          </label>
          <input
            {...register("estado")}
            type="text"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="SP"
            maxLength={2}
          />
        </div>
        
        {/* CEP */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            CEP
          </label>
          <input
            {...register("cep")}
            type="text"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="00000-000"
          />
        </div>
        
        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Status
          </label>
          <select
            {...register("ativo", { valueAsBoolean: true })}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="true">Ativo</option>
            <option value="false">Inativo</option>
          </select>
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
            placeholder="Observações adicionais..."
          />
        </div>
      </div>
      
      {/* Botões */}
      <div className="flex justify-end gap-3 pt-6 border-t">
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
          {isSubmitting ? "Salvando..." : contatoId ? "Atualizar" : "Criar"}
        </Button>
      </div>
    </form>
  );
}
"use client";

import { Edit, Mail, Phone, MapPin, Calendar, FileText } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useContato } from "@/hooks/useContatos";

interface ContatoDetalhesProps {
  contatoId: string | null;
  onEdit: () => void;
  onClose: () => void;
}

export default function ContatoDetalhes({ contatoId, onEdit, onClose }: ContatoDetalhesProps) {
  const { data: contato, isLoading, error } = useContato(contatoId || "", {
    enabled: !!contatoId
  });
  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  if (error || !contato) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Erro ao carregar detalhes do contato</p>
        <Button onClick={onClose} className="mt-4">
          Fechar
        </Button>
      </div>
    );
  }
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };
  
  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">{contato.nome}</h2>
          <div className="flex items-center mt-1">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              contato.ativo ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
            }`}>
              {contato.ativo ? "Ativo" : "Inativo"}
            </span>
          </div>
        </div>
        <Button onClick={onEdit} size="sm">
          <Edit className="w-4 h-4 mr-2" />
          Editar
        </Button>
      </div>
      
      {/* Informações de Contato */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Telefone */}
        {contato.telefone && (
          <div className="flex items-start gap-3">
            <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-700">Telefone</p>
              <p className="text-gray-900">{contato.telefone}</p>
            </div>
          </div>
        )}
        
        {/* Email */}
        {contato.email && (
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-700">Email</p>
              <p className="text-gray-900">
                <a 
                  href={`mailto:${contato.email}`}
                  className="text-blue-600 hover:text-blue-800 hover:underline"
                >
                  {contato.email}
                </a>
              </p>
            </div>
          </div>
        )}
      </div>
      
      {/* Endereço */}
      {(contato.endereco || contato.cidade || contato.estado || contato.cep) && (
        <div className="border-t pt-6">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700 mb-2">Endereço</p>
              <div className="space-y-1 text-gray-900">
                {contato.endereco && <p>{contato.endereco}</p>}
                <div className="flex gap-2">
                  {contato.cidade && <span>{contato.cidade}</span>}
                  {contato.cidade && contato.estado && <span>-</span>}
                  {contato.estado && <span>{contato.estado}</span>}
                </div>
                {contato.cep && <p>CEP: {contato.cep}</p>}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Observações */}
      {contato.observacoes && (
        <div className="border-t pt-6">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-gray-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-700 mb-2">Observações</p>
              <p className="text-gray-900 whitespace-pre-wrap">{contato.observacoes}</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Informações do Sistema */}
      <div className="border-t pt-6">
        <div className="flex items-start gap-3">
          <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-700 mb-2">Informações do Sistema</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
              <div>
                <span className="font-medium">Criado em:</span>
                <br />
                {formatDate(contato.criado_em)}
              </div>
              {contato.atualizado_em && (
                <div>
                  <span className="font-medium">Atualizado em:</span>
                  <br />
                  {formatDate(contato.atualizado_em)}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Botões */}
      <div className="flex justify-end gap-3 pt-6 border-t">
        <Button variant="outline" onClick={onClose}>
          Fechar
        </Button>
      </div>
    </div>
  );
}
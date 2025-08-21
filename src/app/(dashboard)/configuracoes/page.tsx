"use client";

import { useState } from "react";
import { Settings, User, Building, Bell, Shield, Palette } from "lucide-react";
import { useEmpresa } from "@/hooks/useEmpresa";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/Card";

export default function ConfiguracoesPage() {
  const { empresa } = useEmpresa();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('geral');

  const tabs = [
    {
      id: 'geral',
      label: 'Geral',
      icon: Settings,
      description: 'Configurações gerais do sistema'
    },
    {
      id: 'perfil',
      label: 'Perfil',
      icon: User,
      description: 'Informações do usuário'
    },
    {
      id: 'empresa',
      label: 'Empresa',
      icon: Building,
      description: 'Dados da empresa'
    },
    {
      id: 'notificacoes',
      label: 'Notificações',
      icon: Bell,
      description: 'Preferências de notificação'
    },
    {
      id: 'seguranca',
      label: 'Segurança',
      icon: Shield,
      description: 'Configurações de segurança'
    },
    {
      id: 'aparencia',
      label: 'Aparência',
      icon: Palette,
      description: 'Tema e personalização'
    }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'geral':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Configurações Gerais</h3>
            <p className="text-gray-600">Configure as preferências gerais do sistema.</p>
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800">Esta seção está em desenvolvimento.</p>
            </div>
          </div>
        );
      
      case 'perfil':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Informações do Perfil</h3>
            <p className="text-gray-600">Gerencie suas informações pessoais.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome
                </label>
                <input
                  type="text"
                  value={user?.user_metadata?.full_name || user?.email || ''}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  E-mail
                </label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800">Para alterar informações do perfil, entre em contato com o suporte.</p>
            </div>
          </div>
        );
      
      case 'empresa':
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">Dados da Empresa</h3>
            <p className="text-gray-600">Informações da empresa atual.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome da Empresa
                </label>
                <input
                  type="text"
                  value={empresa?.nome || ''}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  CNPJ
                </label>
                <input
                  type="text"
                  value={empresa?.cnpj || ''}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800">Para alterar dados da empresa, entre em contato com o suporte.</p>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-medium text-gray-900">{tabs.find(t => t.id === activeTab)?.label}</h3>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800">Esta seção está em desenvolvimento.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-600">Gerencie as configurações do sistema e preferências</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Menu lateral */}
        <div className="lg:col-span-1">
          <Card className="p-4">
            <nav className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-left rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <div>
                      <div className="font-medium">{tab.label}</div>
                      <div className="text-xs text-gray-500">{tab.description}</div>
                    </div>
                  </button>
                );
              })}
            </nav>
          </Card>
        </div>

        {/* Conteúdo */}
        <div className="lg:col-span-3">
          <Card className="p-6">
            {renderTabContent()}
          </Card>
        </div>
      </div>
    </div>
  );
}
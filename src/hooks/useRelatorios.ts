"use client";

import { useQuery } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabaseClient";

interface RelatorioContatos {
  total_contatos: number;
  contatos_ativos: number;
  contatos_inativos: number;
  novos_contatos_mes: number;
}

interface RelatorioAtendimentos {
  total_atendimentos: number;
  atendimentos_pendentes: number;
  atendimentos_concluidos: number;
  atendimentos_cancelados: number;
  atendimentos_mes: number;
  tempo_medio_atendimento?: number;
}

interface RelatorioAgenda {
  eventos_hoje: number;
  eventos_semana: number;
  eventos_mes: number;
  eventos_pendentes: number;
  eventos_concluidos: number;
}

interface AtendimentosPorTipo {
  tipo: string;
  quantidade: number;
}

interface AtendimentosPorMes {
  mes: string;
  quantidade: number;
}

interface ContatosPorStatus {
  status: string;
  quantidade: number;
}

export function useRelatorioContatos(empresaId: string | null) {
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["relatorio-contatos", empresaId],
    enabled: !!empresaId,
    queryFn: async () => {
      const hoje = new Date();
      const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString();

      // Total de contatos
      const { count: totalContatos } = await supabase
        .from("contatos")
        .select("*", { count: "exact", head: true })
        .eq("empresa_id", empresaId);

      // Contatos ativos
      const { count: contatosAtivos } = await supabase
        .from("contatos")
        .select("*", { count: "exact", head: true })
        .eq("empresa_id", empresaId)
        .eq("ativo", true);

      // Contatos inativos
      const { count: contatosInativos } = await supabase
        .from("contatos")
        .select("*", { count: "exact", head: true })
        .eq("empresa_id", empresaId)
        .eq("ativo", false);

      // Novos contatos do mês
      const { count: novosContatosMes } = await supabase
        .from("contatos")
        .select("*", { count: "exact", head: true })
        .eq("empresa_id", empresaId)
        .gte("criado_em", inicioMes);

      return {
        total_contatos: totalContatos || 0,
        contatos_ativos: contatosAtivos || 0,
        contatos_inativos: contatosInativos || 0,
        novos_contatos_mes: novosContatosMes || 0
      } as RelatorioContatos;
    }
  });
}

export function useRelatorioAtendimentos(empresaId: string | null) {
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["relatorio-atendimentos", empresaId],
    enabled: !!empresaId,
    queryFn: async () => {
      const hoje = new Date();
      const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString();

      // Total de atendimentos
      const { count: totalAtendimentos } = await supabase
        .from("atendimentos")
        .select("*", { count: "exact", head: true })
        .eq("empresa_id", empresaId);

      // Atendimentos por status
      const { count: atendimentosPendentes } = await supabase
        .from("atendimentos")
        .select("*", { count: "exact", head: true })
        .eq("empresa_id", empresaId)
        .eq("status", "pendente");

      const { count: atendimentosConcluidos } = await supabase
        .from("atendimentos")
        .select("*", { count: "exact", head: true })
        .eq("empresa_id", empresaId)
        .eq("status", "concluido");

      const { count: atendimentosCancelados } = await supabase
        .from("atendimentos")
        .select("*", { count: "exact", head: true })
        .eq("empresa_id", empresaId)
        .eq("status", "cancelado");

      // Atendimentos do mês
      const { count: atendimentosMes } = await supabase
        .from("atendimentos")
        .select("*", { count: "exact", head: true })
        .eq("empresa_id", empresaId)
        .gte("data_atendimento", inicioMes);

      return {
        total_atendimentos: totalAtendimentos || 0,
        atendimentos_pendentes: atendimentosPendentes || 0,
        atendimentos_concluidos: atendimentosConcluidos || 0,
        atendimentos_cancelados: atendimentosCancelados || 0,
        atendimentos_mes: atendimentosMes || 0
      } as RelatorioAtendimentos;
    }
  });
}

export function useRelatorioAgenda(empresaId: string | null) {
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["relatorio-agenda", empresaId],
    enabled: !!empresaId,
    queryFn: async () => {
      const hoje = new Date();
      const inicioHoje = hoje.toISOString().split('T')[0];
      const fimHoje = inicioHoje + 'T23:59:59';
      
      const inicioSemana = new Date(hoje.setDate(hoje.getDate() - hoje.getDay())).toISOString().split('T')[0];
      const fimSemana = new Date(hoje.setDate(hoje.getDate() - hoje.getDay() + 6)).toISOString().split('T')[0] + 'T23:59:59';
      
      const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString();
      const fimMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).toISOString().split('T')[0] + 'T23:59:59';

      // Eventos hoje
      const { count: eventosHoje } = await supabase
        .from("agenda")
        .select("*", { count: "exact", head: true })
        .eq("empresa_id", empresaId)
        .gte("data_inicio", inicioHoje)
        .lte("data_inicio", fimHoje);

      // Eventos da semana
      const { count: eventosSemana } = await supabase
        .from("agenda")
        .select("*", { count: "exact", head: true })
        .eq("empresa_id", empresaId)
        .gte("data_inicio", inicioSemana)
        .lte("data_inicio", fimSemana);

      // Eventos do mês
      const { count: eventosMes } = await supabase
        .from("agenda")
        .select("*", { count: "exact", head: true })
        .eq("empresa_id", empresaId)
        .gte("data_inicio", inicioMes)
        .lte("data_inicio", fimMes);

      // Eventos pendentes
      const { count: eventosPendentes } = await supabase
        .from("agenda")
        .select("*", { count: "exact", head: true })
        .eq("empresa_id", empresaId)
        .eq("status", "pendente");

      // Eventos concluídos
      const { count: eventosConcluidos } = await supabase
        .from("agenda")
        .select("*", { count: "exact", head: true })
        .eq("empresa_id", empresaId)
        .eq("status", "concluido");

      return {
        eventos_hoje: eventosHoje || 0,
        eventos_semana: eventosSemana || 0,
        eventos_mes: eventosMes || 0,
        eventos_pendentes: eventosPendentes || 0,
        eventos_concluidos: eventosConcluidos || 0
      } as RelatorioAgenda;
    }
  });
}

export function useAtendimentosPorTipo(empresaId: string | null) {
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["atendimentos-por-tipo", empresaId],
    enabled: !!empresaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("atendimentos")
        .select("tipo")
        .eq("empresa_id", empresaId);

      if (error) throw error;

      // Agrupar por tipo
      const agrupados = (data || []).reduce((acc: Record<string, number>, item) => {
        acc[item.tipo] = (acc[item.tipo] || 0) + 1;
        return acc;
      }, {});

      return Object.entries(agrupados).map(([tipo, quantidade]) => ({
        tipo,
        quantidade
      })) as AtendimentosPorTipo[];
    }
  });
}

export function useAtendimentosPorMes(empresaId: string | null, ano?: number) {
  const supabase = getSupabaseClient();
  const anoAtual = ano || new Date().getFullYear();

  return useQuery({
    queryKey: ["atendimentos-por-mes", empresaId, anoAtual],
    enabled: !!empresaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("atendimentos")
        .select("data_atendimento")
        .eq("empresa_id", empresaId)
        .gte("data_atendimento", `${anoAtual}-01-01`)
        .lte("data_atendimento", `${anoAtual}-12-31`);

      if (error) throw error;

      // Agrupar por mês
      const meses = [
        "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
        "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
      ];

      const agrupados = (data || []).reduce((acc: Record<string, number>, item) => {
        const mes = new Date(item.data_atendimento).getMonth();
        const nomeMes = meses[mes];
        acc[nomeMes] = (acc[nomeMes] || 0) + 1;
        return acc;
      }, {});

      return meses.map(mes => ({
        mes,
        quantidade: agrupados[mes] || 0
      })) as AtendimentosPorMes[];
    }
  });
}

export function useContatosPorStatus(empresaId: string | null) {
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["contatos-por-status", empresaId],
    enabled: !!empresaId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contatos")
        .select("ativo")
        .eq("empresa_id", empresaId);

      if (error) throw error;

      // Agrupar por status
      const agrupados = (data || []).reduce((acc: Record<string, number>, item) => {
        const status = item.ativo ? "Ativo" : "Inativo";
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      }, {});

      return Object.entries(agrupados).map(([status, quantidade]) => ({
        status,
        quantidade
      })) as ContatosPorStatus[];
    }
  });
}
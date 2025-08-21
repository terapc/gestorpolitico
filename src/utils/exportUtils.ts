/**
 * Utilitários para exportação de dados
 */

export interface ExportColumn {
  key: string;
  label: string;
  format?: (value: any) => string;
  width?: number;
}

export interface ExportOptions {
  filename?: string;
  includeHeaders?: boolean;
  delimiter?: string;
  encoding?: string;
  dateFormat?: 'iso' | 'br' | 'us';
  includeTimestamp?: boolean;
}

/**
 * Exporta dados para CSV
 */
export function exportToCSV(
  data: any[],
  columns?: ExportColumn[],
  options: ExportOptions = {}
): void {
  const {
    filename = 'export',
    includeHeaders = true,
    delimiter = ',',
    encoding = 'utf-8',
    includeTimestamp = true
  } = options;

  if (!data || data.length === 0) {
    alert('Não há dados para exportar');
    return;
  }

  let csvContent = '';
  
  // BOM para UTF-8 (garante acentos no Excel)
  if (encoding === 'utf-8') {
    csvContent = '\uFEFF';
  }

  // Headers
  if (includeHeaders) {
    if (columns && columns.length > 0) {
      csvContent += columns.map(col => `"${col.label}"`).join(delimiter) + '\n';
    } else {
      const headers = Object.keys(data[0]);
      csvContent += headers.map(h => `"${h}"`).join(delimiter) + '\n';
    }
  }

  // Data rows
  data.forEach(row => {
    if (columns && columns.length > 0) {
      csvContent += columns.map(col => {
        let value = row[col.key] || '';
        
        // Aplica formatação se definida
        if (col.format) {
          value = col.format(value);
        }
        
        // Escapa aspas duplas
        return `"${String(value).replace(/"/g, '""')}"`;
      }).join(delimiter) + '\n';
    } else {
      const values = Object.values(row);
      csvContent += values.map(val => {
        const value = val || '';
        return `"${String(value).replace(/"/g, '""')}"`;
      }).join(delimiter) + '\n';
    }
  });

  // Adiciona timestamp ao nome do arquivo se solicitado
  let finalFilename = filename;
  if (includeTimestamp) {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
    finalFilename = `${filename}_${timestamp}`;
  }

  // Download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${finalFilename}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

/**
 * Exporta dados para Excel (XLSX)
 */
export function exportToExcel(
  data: any[],
  columns?: ExportColumn[],
  options: ExportOptions = {}
): void {
  // Para implementação futura com biblioteca como xlsx
  console.warn('Exportação para Excel não implementada. Use CSV como alternativa.');
  exportToCSV(data, columns, options);
}

/**
 * Exporta dados para JSON
 */
export function exportToJSON(
  data: any[],
  options: ExportOptions = {}
): void {
  const {
    filename = 'export',
    includeTimestamp = true
  } = options;

  if (!data || data.length === 0) {
    alert('Não há dados para exportar');
    return;
  }

  const jsonContent = JSON.stringify(data, null, 2);
  
  let finalFilename = filename;
  if (includeTimestamp) {
    const timestamp = new Date().toISOString().slice(0, 19).replace(/[:-]/g, '');
    finalFilename = `${filename}_${timestamp}`;
  }

  const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${finalFilename}.json`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

/**
 * Formata dados para exportação
 */
export const exportFormatters = {
  currency: (value: number) => {
    if (value === null || value === undefined) return '0,00';
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  },
  
  date: (value: string | Date) => {
    if (!value) return '';
    const date = typeof value === 'string' ? new Date(value) : value;
    return date.toLocaleDateString('pt-BR');
  },
  
  datetime: (value: string | Date) => {
    if (!value) return '';
    const date = typeof value === 'string' ? new Date(value) : value;
    return date.toLocaleString('pt-BR');
  },
  
  phone: (value: string) => {
    if (!value) return '';
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    } else if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
    }
    return value;
  },
  
  boolean: (value: boolean) => {
    if (value === null || value === undefined) return '';
    return value ? 'Sim' : 'Não';
  },
  
  status: (value: string) => {
    const statusMap: Record<string, string> = {
      'ativo': 'Ativo',
      'inativo': 'Inativo',
      'pendente': 'Pendente',
      'em_andamento': 'Em Andamento',
      'concluido': 'Concluído',
      'cancelado': 'Cancelado',
      'agendado': 'Agendado'
    };
    return statusMap[value] || value || '';
  },
  
  removeHtml: (value: string) => {
    if (!value) return '';
    return value.replace(/<[^>]*>/g, '');
  },
  
  truncate: (maxLength: number) => (value: string) => {
    if (!value) return '';
    return value.length > maxLength ? `${value.substring(0, maxLength)}...` : value;
  }
};

/**
 * Configurações pré-definidas para exportação
 */
export const exportConfigs = {
  contatos: {
    columns: [
      { key: 'nome', label: 'Nome' },
      { key: 'email', label: 'E-mail' },
      { key: 'telefone', label: 'Telefone', format: exportFormatters.phone },
      { key: 'empresa', label: 'Empresa' },
      { key: 'cargo', label: 'Cargo' },
      { key: 'endereco', label: 'Endereço' },
      { key: 'cidade', label: 'Cidade' },
      { key: 'estado', label: 'Estado' },
      { key: 'cep', label: 'CEP' },
      { key: 'status', label: 'Status', format: exportFormatters.status },
      { key: 'created_at', label: 'Data de Criação', format: exportFormatters.datetime },
      { key: 'updated_at', label: 'Última Atualização', format: exportFormatters.datetime }
    ] as ExportColumn[],
    options: {
      filename: 'contatos'
    } as ExportOptions
  },
  
  atendimentos: {
    columns: [
      { key: 'assunto', label: 'Assunto' },
      { key: 'descricao', label: 'Descrição', format: exportFormatters.removeHtml },
      { key: 'tipo', label: 'Tipo' },
      { key: 'status', label: 'Status', format: exportFormatters.status },
      { key: 'prioridade', label: 'Prioridade' },
      { key: 'contato_nome', label: 'Contato' },
      { key: 'responsavel', label: 'Responsável' },
      { key: 'data_vencimento', label: 'Data de Vencimento', format: exportFormatters.date },
      { key: 'observacoes', label: 'Observações', format: exportFormatters.removeHtml },
      { key: 'created_at', label: 'Data de Criação', format: exportFormatters.datetime },
      { key: 'updated_at', label: 'Última Atualização', format: exportFormatters.datetime }
    ] as ExportColumn[],
    options: {
      filename: 'atendimentos'
    } as ExportOptions
  },
  
  agenda: {
    columns: [
      { key: 'titulo', label: 'Título' },
      { key: 'descricao', label: 'Descrição', format: exportFormatters.removeHtml },
      { key: 'tipo', label: 'Tipo' },
      { key: 'status', label: 'Status', format: exportFormatters.status },
      { key: 'data_inicio', label: 'Data/Hora Início', format: exportFormatters.datetime },
      { key: 'data_fim', label: 'Data/Hora Fim', format: exportFormatters.datetime },
      { key: 'contato_nome', label: 'Contato' },
      { key: 'local', label: 'Local' },
      { key: 'observacoes', label: 'Observações', format: exportFormatters.removeHtml },
      { key: 'created_at', label: 'Data de Criação', format: exportFormatters.datetime },
      { key: 'updated_at', label: 'Última Atualização', format: exportFormatters.datetime }
    ] as ExportColumn[],
    options: {
      filename: 'agenda'
    } as ExportOptions
  }
};

/**
 * Gera relatório de resumo para exportação
 */
export function generateSummaryReport(
  data: any[],
  type: 'contatos' | 'atendimentos' | 'agenda'
): any[] {
  if (!data || data.length === 0) return [];

  const summary: any = {
    total_registros: data.length,
    data_geracao: new Date().toLocaleString('pt-BR')
  };

  switch (type) {
    case 'contatos': {
      const contatosAtivos = data.filter(c => c.status === 'ativo').length;
      const contatosInativos = data.filter(c => c.status === 'inativo').length;
      
      summary.contatos_ativos = contatosAtivos;
      summary.contatos_inativos = contatosInativos;
      summary.percentual_ativos = ((contatosAtivos / data.length) * 100).toFixed(1) + '%';
      break;
    }
      
    case 'atendimentos': {
      const pendentes = data.filter(a => a.status === 'pendente').length;
      const emAndamento = data.filter(a => a.status === 'em_andamento').length;
      const concluidos = data.filter(a => a.status === 'concluido').length;
      const cancelados = data.filter(a => a.status === 'cancelado').length;
      
      summary.pendentes = pendentes;
      summary.em_andamento = emAndamento;
      summary.concluidos = concluidos;
      summary.cancelados = cancelados;
      summary.taxa_conclusao = ((concluidos / data.length) * 100).toFixed(1) + '%';
      break;
    }
      
    case 'agenda': {
      const agendados = data.filter(e => e.status === 'agendado').length;
      const eventosAndamento = data.filter(e => e.status === 'em_andamento').length;
      const eventosConcluidos = data.filter(e => e.status === 'concluido').length;
      const eventosCancelados = data.filter(e => e.status === 'cancelado').length;
      
      summary.agendados = agendados;
      summary.em_andamento = eventosAndamento;
      summary.concluidos = eventosConcluidos;
      summary.cancelados = eventosCancelados;
      break;
    }
  }

  return [summary];
}
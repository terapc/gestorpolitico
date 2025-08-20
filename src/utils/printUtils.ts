/**
 * Utilitários para funcionalidades de impressão
 */

export interface PrintOptions {
  title?: string;
  subtitle?: string;
  showDate?: boolean;
  showLogo?: boolean;
  orientation?: 'portrait' | 'landscape';
  fontSize?: 'small' | 'medium' | 'large';
  margins?: 'narrow' | 'normal' | 'wide';
}

export interface PrintColumn {
  key: string;
  label: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  format?: (value: any) => string;
}

/**
 * Gera HTML para impressão de tabela
 */
export function generatePrintHTML(
  data: any[],
  columns: PrintColumn[],
  options: PrintOptions = {}
): string {
  const {
    title = 'Relatório',
    subtitle,
    showDate = true,
    showLogo = false,
    orientation = 'portrait',
    fontSize = 'medium',
    margins = 'normal'
  } = options;

  const currentDate = new Date().toLocaleDateString('pt-BR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const fontSizeClass = {
    small: '12px',
    medium: '14px',
    large: '16px'
  }[fontSize];

  const marginClass = {
    narrow: '0.5cm',
    normal: '1cm',
    wide: '2cm'
  }[margins];

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${title}</title>
      <style>
        @page {
          size: ${orientation};
          margin: ${marginClass};
        }
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: Arial, sans-serif;
          font-size: ${fontSizeClass};
          line-height: 1.4;
          color: #333;
        }
        
        .header {
          text-align: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 2px solid #333;
        }
        
        .logo {
          max-height: 60px;
          margin-bottom: 10px;
        }
        
        .title {
          font-size: 24px;
          font-weight: bold;
          margin-bottom: 5px;
        }
        
        .subtitle {
          font-size: 16px;
          color: #666;
          margin-bottom: 10px;
        }
        
        .date {
          font-size: 12px;
          color: #888;
        }
        
        .table-container {
          margin: 20px 0;
        }
        
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
        }
        
        th, td {
          border: 1px solid #ddd;
          padding: 8px;
          text-align: left;
        }
        
        th {
          background-color: #f5f5f5;
          font-weight: bold;
          font-size: ${fontSize === 'small' ? '11px' : fontSize === 'large' ? '15px' : '13px'};
        }
        
        tr:nth-child(even) {
          background-color: #f9f9f9;
        }
        
        .text-center { text-align: center; }
        .text-right { text-align: right; }
        
        .footer {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          text-align: center;
          font-size: 10px;
          color: #888;
        }
        
        .summary {
          margin-top: 20px;
          padding: 15px;
          background-color: #f8f9fa;
          border-radius: 5px;
        }
        
        .summary-title {
          font-weight: bold;
          margin-bottom: 10px;
        }
        
        .summary-item {
          margin-bottom: 5px;
        }
        
        @media print {
          .no-print {
            display: none;
          }
          
          body {
            -webkit-print-color-adjust: exact;
          }
        }
      </style>
    </head>
    <body>
      <div class="header">
        ${showLogo ? '<img src="/logo.png" alt="Logo" class="logo">' : ''}
        <div class="title">${title}</div>
        ${subtitle ? `<div class="subtitle">${subtitle}</div>` : ''}
        ${showDate ? `<div class="date">Gerado em: ${currentDate}</div>` : ''}
      </div>
      
      <div class="table-container">
        <table>
          <thead>
            <tr>
              ${columns.map(col => `
                <th style="${col.width ? `width: ${col.width};` : ''} text-align: ${col.align || 'left'}">
                  ${col.label}
                </th>
              `).join('')}
            </tr>
          </thead>
          <tbody>
            ${data.map(row => `
              <tr>
                ${columns.map(col => {
                  const value = row[col.key];
                  const formattedValue = col.format ? col.format(value) : (value || '-');
                  return `<td class="text-${col.align || 'left'}">${formattedValue}</td>`;
                }).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      
      ${data.length > 0 ? `
        <div class="summary">
          <div class="summary-title">Resumo</div>
          <div class="summary-item">Total de registros: ${data.length}</div>
        </div>
      ` : ''}
      
      <div class="footer">
        <div>Relatório gerado automaticamente pelo Sistema de Gestão</div>
        <div>Página 1 de 1</div>
      </div>
    </body>
    </html>
  `;
}

/**
 * Abre janela de impressão com conteúdo customizado
 */
export function printContent(
  data: any[],
  columns: PrintColumn[],
  options: PrintOptions = {}
): void {
  const html = generatePrintHTML(data, columns, options);
  
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Popup bloqueado. Permita popups para imprimir.');
    return;
  }
  
  printWindow.document.write(html);
  printWindow.document.close();
  
  // Aguarda o carregamento e imprime
  printWindow.onload = () => {
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };
}

/**
 * Formata valores para exibição
 */
export const formatters = {
  currency: (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0);
  },
  
  date: (value: string | Date) => {
    if (!value) return '-';
    const date = typeof value === 'string' ? new Date(value) : value;
    return date.toLocaleDateString('pt-BR');
  },
  
  datetime: (value: string | Date) => {
    if (!value) return '-';
    const date = typeof value === 'string' ? new Date(value) : value;
    return date.toLocaleString('pt-BR');
  },
  
  phone: (value: string) => {
    if (!value) return '-';
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length === 11) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7)}`;
    } else if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6)}`;
    }
    return value;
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
    return statusMap[value] || value || '-';
  },
  
  truncate: (maxLength: number) => (value: string) => {
    if (!value) return '-';
    return value.length > maxLength ? `${value.substring(0, maxLength)}...` : value;
  }
};

/**
 * Configurações pré-definidas para diferentes tipos de relatório
 */
export const printConfigs = {
  contatos: {
    columns: [
      { key: 'nome', label: 'Nome', width: '25%' },
      { key: 'email', label: 'E-mail', width: '25%' },
      { key: 'telefone', label: 'Telefone', width: '15%', format: formatters.phone },
      { key: 'empresa', label: 'Empresa', width: '20%' },
      { key: 'status', label: 'Status', width: '15%', align: 'center' as const, format: formatters.status }
    ] as PrintColumn[],
    options: {
      title: 'Relatório de Contatos',
      orientation: 'landscape' as const
    } as PrintOptions
  },
  
  atendimentos: {
    columns: [
      { key: 'assunto', label: 'Assunto', width: '30%', format: formatters.truncate(40) },
      { key: 'contato', label: 'Contato', width: '20%' },
      { key: 'tipo', label: 'Tipo', width: '15%', align: 'center' as const },
      { key: 'status', label: 'Status', width: '15%', align: 'center' as const, format: formatters.status },
      { key: 'data_vencimento', label: 'Vencimento', width: '20%', align: 'center' as const, format: formatters.date }
    ] as PrintColumn[],
    options: {
      title: 'Relatório de Atendimentos',
      orientation: 'landscape' as const
    } as PrintOptions
  },
  
  agenda: {
    columns: [
      { key: 'titulo', label: 'Título', width: '25%' },
      { key: 'tipo', label: 'Tipo', width: '15%', align: 'center' as const },
      { key: 'data_inicio', label: 'Data/Hora Início', width: '20%', align: 'center' as const, format: formatters.datetime },
      { key: 'data_fim', label: 'Data/Hora Fim', width: '20%', align: 'center' as const, format: formatters.datetime },
      { key: 'status', label: 'Status', width: '20%', align: 'center' as const, format: formatters.status }
    ] as PrintColumn[],
    options: {
      title: 'Relatório de Agenda',
      orientation: 'landscape' as const
    } as PrintOptions
  }
};
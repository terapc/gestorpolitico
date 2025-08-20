# Especificação de Requisitos - Módulos Frontend

## 1. Visão Geral do Produto

Este documento especifica os requisitos para implementação dos módulos frontend de Contatos, Atendimentos, Agenda e Relatórios do sistema Gestor Político SaaS. O sistema utiliza Next.js 13 com App Router e Supabase como backend, com autenticação e RLS já configurados.

## 2. Funcionalidades Principais

### 2.1 Papéis de Usuário

| Papel               | Método de Registro      | Permissões Principais                              |
| ------------------- | ----------------------- | -------------------------------------------------- |
| Usuário Autenticado | Login via Supabase Auth | Acesso completo aos módulos da empresa selecionada |
| Administrador       | Convite/Cadastro direto | Gestão completa de usuários e configurações        |

### 2.2 Módulos de Funcionalidade

Nossos requisitos consistem nos seguintes módulos principais:

1. **Contatos**: CRUD completo, filtros avançados, visualização detalhada, ações rápidas
2. **Atendimentos**: CRUD completo, relacionamento com contatos, filtros por status/responsável, exportação
3. **Agenda**: CRUD de compromissos, visualização calendário/lista, filtros por data, exportação
4. **Relatórios**: Relatórios de contatos e atendimentos, exportação CSV, impressão formatada

### 2.3 Detalhes das Páginas

| Página       | Módulo                 | Descrição da Funcionalidade                                                                         |
| ------------ | ---------------------- | --------------------------------------------------------------------------------------------------- |
| Contatos     | Lista de Contatos      | Exibir tabela paginada com filtros (nome, telefone, email, status), ações CRUD, busca rápida        |
| Contatos     | Detalhes do Contato    | Visualizar informações completas, histórico de atendimentos, edição inline, ações favoritar/excluir |
| Contatos     | Formulário Contato     | Criar/editar contato com validação, campos obrigatórios, upload de foto                             |
| Atendimentos | Lista de Atendimentos  | Tabela com filtros (responsável, status, data), exportação CSV, impressão, paginação                |
| Atendimentos | Detalhes Atendimento   | Visualizar atendimento completo, histórico de alterações, anexos, comentários                       |
| Atendimentos | Formulário Atendimento | Criar/editar com seleção de contato, campos obrigatórios, upload de anexos                          |
| Agenda       | Lista de Compromissos  | Visualização lista/calendário, filtros por data/criador, exportação, ações CRUD                     |
| Agenda       | Detalhes Compromisso   | Informações completas, participantes, local, lembretes, edição rápida                               |
| Agenda       | Formulário Compromisso | Criar/editar com seleção de participantes, validação de conflitos, recorrência                      |
| Relatórios   | Dashboard Relatórios   | Seleção de tipo de relatório, filtros por período, preview, exportação                              |
| Relatórios   | Visualização Relatório | Exibir dados formatados, gráficos simples, opções de impressão/exportação                           |

## 3. Fluxo Principal de Processos

### Fluxo do Usuário:

1. **Login** → Seleção de empresa → Dashboard principal
2. **Navegação** → Menu lateral com módulos (Contatos, Atendimentos, Agenda, Relatórios)
3. **Operações CRUD** → Listar → Filtrar → Criar/Editar/Excluir → Confirmar ações
4. **Exportação** → Selecionar dados → Aplicar filtros → Exportar CSV/Imprimir
5. **Relatórios** → Selecionar tipo → Definir período → Gerar → Exportar

```mermaid
graph TD
    A[Dashboard] --> B[Contatos]
    A --> C[Atendimentos]
    A --> D[Agenda]
    A --> E[Relatórios]
    
    B --> B1[Lista Contatos]
    B1 --> B2[Detalhes Contato]
    B1 --> B3[Novo Contato]
    B2 --> B4[Editar Contato]
    
    C --> C1[Lista Atendimentos]
    C1 --> C2[Detalhes Atendimento]
    C1 --> C3[Novo Atendimento]
    C2 --> C4[Editar Atendimento]
    
    D --> D1[Lista Agenda]
    D1 --> D2[Visualização Calendário]
    D1 --> D3[Novo Compromisso]
    D2 --> D4[Detalhes Compromisso]
    
    E --> E1[Relatório Contatos]
    E --> E2[Relatório Atendimentos]
    E1 --> E3[Exportar/Imprimir]
    E2 --> E3
```

## 4. Design da Interface do Usuário

### 4.1 Estilo de Design

* **Cores Primárias**: Azul (#3B82F6), Cinza (#6B7280)

* **Cores Secundárias**: Verde (#10B981) para sucesso, Vermelho (#EF4444) para erro

* **Estilo de Botões**: Arredondados (rounded), com hover states, ícones consistentes

* **Fontes**: Inter ou system fonts, tamanhos 12px-24px

* **Layout**: Card-based, navegação top + sidebar, espaçamento consistente (4px grid)

* **Ícones**: Heroicons ou Lucide React, estilo outline

### 4.2 Visão Geral do Design das Páginas

| Página             | Módulo                  | Elementos UI                                                                                     |
| ------------------ | ----------------------- | ------------------------------------------------------------------------------------------------ |
| Lista Contatos     | Tabela Principal        | DataTable responsiva, FilterBar no topo, paginação inferior, botões ação (Novo, Editar, Excluir) |
| Detalhes Contato   | Card Informações        | Layout 2 colunas, foto perfil, tabs (Dados, Atendimentos, Histórico), botões flutuantes          |
| Lista Atendimentos | Tabela + Filtros        | FilterBar com selects (responsável, status), DatePicker, botões Exportar/Imprimir                |
| Agenda Calendário  | Visualização Calendário | Componente calendário full-featured, modal para detalhes, drag-and-drop para reagendar           |
| Relatórios         | Dashboard Cards         | Cards seleção tipo relatório, formulário filtros, preview área, botões ação                      |

### 4.3 Responsividade

* **Desktop-first** com adaptação mobile

* **Menu lateral recolhível** no desktop, drawer no mobile

* **Tabelas responsivas** com scroll horizontal e cards em mobile

* **Touch optimization** para ações mobile (botões maiores, gestos)

* **Breakpoints**: sm (640px), md (768px), lg (1024px), xl (1280px)

## 5. Especificações Técnicas

### 5.1 Componentes Reutilizáveis

* **DataTable**: Tabela com paginação, ordenação, filtros

* **FilterBar**: Barra de filtros com inputs, selects, date pickers

* **Button**: Botões padronizados com variantes (primary, secondary, danger)

* **Modal**: Modais para confirmação, formulários, detalhes

* **StatusBadge**: Badges para status (ativo, inativo, pendente)

* **LoadingSpinner**: Indicadores de carregamento

* **Toast**: Notificações de sucesso/erro

### 5.2 Integração Supabase

* **Autenticação**: Usar contexto auth existente

* **RLS**: Respeitar políticas por empresa\_id

* **Real-time**: Subscriptions para atualizações automáticas

* **Storage**: Upload de arquivos (fotos, anexos)

* **Queries**: Otimizadas com select específicos, joins necessários

### 5.3 Funcionalidades Avançadas

* **Exportação CSV**: Biblioteca react-csv ou papaparse

* **Impressão**: CSS print styles + window\.print()

* **Filtros Avançados**: Múltiplos critérios, salvamento de filtros

* **Paginação**: Server-side com Supabase range()

* **Busca**: Full-text search com PostgreSQL

* **Validação**: React Hook Form + Zod schemas

## 6. Critérios de Aceitação

### 6.1 Funcionalidades Obrigatórias

* ✅ CRUD completo para todos os módulos

* ✅ Filtros funcionais em todas as listagens

* ✅ Paginação server-side

* ✅ Exportação CSV e impressão

* ✅ Design responsivo

* ✅ Validação de formulários

* ✅ Tratamento de erros

* ✅ Loading states

* ✅ Confirmação de ações destrutivas

### 6.2 Performance

* Carregamento inicial < 3s

* Operações CRUD < 1s

* Exportação < 5s para até 1000 registros

* Responsividade mobile fluida

### 6.3 Usabilidade

* Interface intuitiva sem necessidade de treinamento

* Mensagens de erro claras e acionáveis

* Atalhos de teclado para ações principais

* Navegação consistente entre módulos

* Feedback visual para todas as ações


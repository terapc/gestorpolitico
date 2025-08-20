# Arquitetura Técnica - Módulos Frontend

## 1. Arquitetura do Sistema

```mermaid
graph TD
    A[Navegador do Usuário] --> B[Next.js 13 App Router]
    B --> C[Supabase Client SDK]
    C --> D[Supabase Backend]
    
    subgraph "Frontend Layer"
        B
        E[React Components]
        F[Custom Hooks]
        G[Context Providers]
    end
    
    subgraph "Backend Layer (Supabase)"
        D
        H[PostgreSQL Database]
        I[Row Level Security]
        J[Real-time Subscriptions]
        K[Storage]
    end
    
    B --> E
    B --> F
    B --> G
    C --> H
    C --> I
    C --> J
    C --> K
```

## 2. Descrição das Tecnologias

* **Frontend**: Next.js 13 + React 18 + TypeScript + Tailwind CSS

* **Backend**: Supabase (PostgreSQL + Auth + Storage + Real-time)

* **Estado**: React Context + Custom Hooks

* **Formulários**: React Hook Form + Zod

* **Tabelas**: TanStack Table v8

* **Exportação**: react-csv + jsPDF

* **Ícones**: Heroicons

* **Notificações**: react-hot-toast

## 3. Definições de Rotas

| Rota                       | Propósito                                       |
| -------------------------- | ----------------------------------------------- |
| `/contatos`                | Lista paginada de contatos com filtros          |
| `/contatos/[id]`           | Detalhes e edição de contato específico         |
| `/contatos/novo`           | Formulário de criação de novo contato           |
| `/atendimentos`            | Lista de atendimentos com filtros e exportação  |
| `/atendimentos/[id]`       | Detalhes e edição de atendimento                |
| `/atendimentos/novo`       | Formulário de novo atendimento                  |
| `/agenda`                  | Visualização de compromissos (lista/calendário) |
| `/agenda/[id]`             | Detalhes e edição de compromisso                |
| `/agenda/novo`             | Formulário de novo compromisso                  |
| `/relatorios`              | Dashboard de relatórios                         |
| `/relatorios/contatos`     | Relatório específico de contatos                |
| `/relatorios/atendimentos` | Relatório específico de atendimentos            |

## 4. Definições de API (Supabase)

### 4.1 Tipos TypeScript Principais

```typescript
// Tipos base do banco de dados
interface Contato {
  id: string;
  empresa_id: number;
  nome: string;
  email?: string;
  telefone?: string;
  celular?: string;
  endereco?: string;
  observacoes?: string;
  status: 'ativo' | 'inativo';
  foto_url?: string;
  created_at: string;
  updated_at: string;
}

interface Atendimento {
  id: string;
  empresa_id: number;
  contato_id: string;
  titulo: string;
  descricao?: string;
  responsavel_id: string;
  status: 'pendente' | 'em_andamento' | 'concluido' | 'cancelado';
  data_atendimento: string;
  created_at: string;
  updated_at: string;
  // Relacionamentos
  contato?: Contato;
  responsavel?: Usuario;
}

interface AgendaItem {
  id: string;
  empresa_id: number;
  titulo: string;
  descricao?: string;
  data_inicio: string;
  data_fim: string;
  local?: string;
  criador_id: string;
  status: 'agendado' | 'realizado' | 'cancelado';
  created_at: string;
  updated_at: string;
  // Relacionamentos
  criador?: Usuario;
  participantes?: AgendaParticipante[];
}

interface Usuario {
  id: string;
  nome: string;
  email: string;
  avatar_url?: string;
}
```

### 4.2 Operações Supabase Principais

**Contatos**

```typescript
// Listar contatos com filtros e paginação
const { data, error, count } = await supabase
  .from('contatos')
  .select('*', { count: 'exact' })
  .eq('empresa_id', empresaId)
  .ilike('nome', `%${filtroNome}%`)
  .eq('status', filtroStatus)
  .range(offset, offset + limit - 1)
  .order('nome');

// Criar contato
const { data, error } = await supabase
  .from('contatos')
  .insert({
    empresa_id: empresaId,
    nome,
    email,
    telefone,
    status: 'ativo'
  })
  .select()
  .single();

// Atualizar contato
const { data, error } = await supabase
  .from('contatos')
  .update({ nome, email, telefone })
  .eq('id', contatoId)
  .eq('empresa_id', empresaId)
  .select()
  .single();
```

**Atendimentos**

```typescript
// Listar atendimentos com joins
const { data, error } = await supabase
  .from('atendimentos')
  .select(`
    *,
    contato:contatos(id, nome, email),
    responsavel:usuarios(id, nome)
  `)
  .eq('empresa_id', empresaId)
  .gte('data_atendimento', dataInicio)
  .lte('data_atendimento', dataFim)
  .order('data_atendimento', { ascending: false });
```

**Agenda**

```typescript
// Listar compromissos do mês
const { data, error } = await supabase
  .from('agenda')
  .select(`
    *,
    criador:usuarios(id, nome),
    participantes:agenda_participantes(
      usuario:usuarios(id, nome)
    )
  `)
  .eq('empresa_id', empresaId)
  .gte('data_inicio', inicioMes)
  .lt('data_inicio', fimMes)
  .order('data_inicio');
```

## 5. Arquitetura de Componentes

```mermaid
graph TD
    A[App Layout] --> B[Sidebar Navigation]
    A --> C[Main Content Area]
    
    C --> D[Page Components]
    D --> E[ContatosPage]
    D --> F[AtendimentosPage]
    D --> G[AgendaPage]
    D --> H[RelatoriosPage]
    
    E --> I[ContatosList]
    E --> J[ContatoForm]
    E --> K[ContatoDetails]
    
    I --> L[DataTable]
    I --> M[FilterBar]
    I --> N[Pagination]
    
    subgraph "Shared Components"
        L
        M
        N
        O[Button]
        P[Modal]
        Q[StatusBadge]
        R[LoadingSpinner]
    end
    
    subgraph "Custom Hooks"
        S[useContatos]
        T[useAtendimentos]
        U[useAgenda]
        V[useExportacao]
    end
```

## 6. Estrutura de Pastas

```
src/
├── app/
│   ├── contatos/
│   │   ├── page.tsx                 # Lista de contatos
│   │   ├── [id]/
│   │   │   └── page.tsx             # Detalhes do contato
│   │   └── novo/
│   │       └── page.tsx             # Novo contato
│   ├── atendimentos/
│   │   ├── page.tsx                 # Lista de atendimentos
│   │   ├── [id]/
│   │   │   └── page.tsx             # Detalhes do atendimento
│   │   └── novo/
│   │       └── page.tsx             # Novo atendimento
│   ├── agenda/
│   │   ├── page.tsx                 # Agenda principal
│   │   ├── [id]/
│   │   │   └── page.tsx             # Detalhes do compromisso
│   │   └── novo/
│   │       └── page.tsx             # Novo compromisso
│   └── relatorios/
│       ├── page.tsx                 # Dashboard relatórios
│       ├── contatos/
│       │   └── page.tsx             # Relatório contatos
│       └── atendimentos/
│           └── page.tsx             # Relatório atendimentos
├── components/
│   ├── contatos/
│   │   ├── ContatosList.tsx
│   │   ├── ContatoForm.tsx
│   │   ├── ContatoDetails.tsx
│   │   └── ContatoCard.tsx
│   ├── atendimentos/
│   │   ├── AtendimentosList.tsx
│   │   ├── AtendimentoForm.tsx
│   │   └── AtendimentoDetails.tsx
│   ├── agenda/
│   │   ├── AgendaCalendar.tsx
│   │   ├── AgendaList.tsx
│   │   ├── CompromissoForm.tsx
│   │   └── CompromissoCard.tsx
│   ├── relatorios/
│   │   ├── RelatoriosDashboard.tsx
│   │   ├── RelatorioContatos.tsx
│   │   └── RelatorioAtendimentos.tsx
│   ├── shared/
│   │   ├── DataTable.tsx
│   │   ├── FilterBar.tsx
│   │   ├── Pagination.tsx
│   │   ├── ExportButton.tsx
│   │   ├── PrintButton.tsx
│   │   └── SearchInput.tsx
│   └── ui/
│       ├── Button.tsx
│       ├── Modal.tsx
│       ├── StatusBadge.tsx
│       ├── LoadingSpinner.tsx
│       └── Toast.tsx
├── hooks/
│   ├── useContatos.ts
│   ├── useAtendimentos.ts
│   ├── useAgenda.ts
│   ├── useRelatorios.ts
│   ├── useExportacao.ts
│   ├── usePaginacao.ts
│   └── useFilters.ts
├── lib/
│   ├── supabase.ts
│   ├── types.ts
│   ├── utils.ts
│   ├── validations.ts
│   └── exportacao.ts
└── styles/
    ├── globals.css
    └── print.css
```

## 7. Modelo de Dados

### 7.1 Diagrama ER Simplificado

```mermaid
erDiagram
    EMPRESAS ||--o{ CONTATOS : possui
    EMPRESAS ||--o{ USUARIOS : possui
    EMPRESAS ||--o{ ATENDIMENTOS : possui
    EMPRESAS ||--o{ AGENDA : possui
    
    CONTATOS ||--o{ ATENDIMENTOS : recebe
    USUARIOS ||--o{ ATENDIMENTOS : responsavel
    USUARIOS ||--o{ AGENDA : criador
    
    AGENDA ||--o{ AGENDA_PARTICIPANTES : tem
    USUARIOS ||--o{ AGENDA_PARTICIPANTES : participa
    
    CONTATOS {
        uuid id PK
        int empresa_id FK
        string nome
        string email
        string telefone
        string status
        timestamp created_at
    }
    
    ATENDIMENTOS {
        uuid id PK
        int empresa_id FK
        uuid contato_id FK
        uuid responsavel_id FK
        string titulo
        text descricao
        string status
        timestamp data_atendimento
    }
    
    AGENDA {
        uuid id PK
        int empresa_id FK
        uuid criador_id FK
        string titulo
        timestamp data_inicio
        timestamp data_fim
        string local
        string status
    }
```

### 7.2 Políticas RLS Existentes

```sql
-- Contatos: usuários só veem contatos da sua empresa
CREATE POLICY "contatos_empresa_policy" ON contatos
  FOR ALL USING (
    empresa_id IN (
      SELECT empresa_id FROM usuarios_empresas 
      WHERE usuario_id = auth.uid()
    )
  );

-- Atendimentos: mesma lógica
CREATE POLICY "atendimentos_empresa_policy" ON atendimentos
  FOR ALL USING (
    empresa_id IN (
      SELECT empresa_id FROM usuarios_empresas 
      WHERE usuario_id = auth.uid()
    )
  );

-- Agenda: mesma lógica
CREATE POLICY "agenda_empresa_policy" ON agenda
  FOR ALL USING (
    empresa_id IN (
      SELECT empresa_id FROM usuarios_empresas 
      WHERE usuario_id = auth.uid()
    )
  );
```

## 8. Funcionalidades Especiais

### 8.1 Exportação CSV

```typescript
// Hook para exportação
export function useExportacao() {
  const exportarCSV = useCallback((dados: any[], nomeArquivo: string) => {
    const csv = Papa.unparse(dados);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${nomeArquivo}_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
  }, []);
  
  return { exportarCSV };
}
```

### 8.2 Impressão Formatada

```typescript
// Componente de impressão
export function PrintButton({ dados, tipo }: { dados: any[], tipo: string }) {
  const imprimir = () => {
    const printWindow = window.open('', '_blank');
    printWindow?.document.write(`
      <html>
        <head>
          <title>Relatório ${tipo}</title>
          <link rel="stylesheet" href="/styles/print.css">
        </head>
        <body>
          ${gerarHTMLRelatorio(dados, tipo)}
        </body>
      </html>
    `);
    printWindow?.print();
  };
  
  return <Button onClick={imprimir}>Imprimir</Button>;
}
```

### 8.3 Real-time Updates

```typescript
// Hook para atualizações em tempo real
export function useRealtimeContatos(empresaId: number) {
  const [contatos, setContatos] = useState<Contato[]>([]);
  
  useEffect(() => {
    const subscription = supabase
      .channel('contatos_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'contatos',
        filter: `empresa_id=eq.${empresaId}`
      }, (payload) => {
        // Atualizar estado local
        handleRealtimeChange(payload);
      })
      .subscribe();
      
    return () => subscription.unsubscribe();
  }, [empresaId]);
  
  return contatos;
}
```

## 9. Performance e Otimizações

### 9.1 Estratégias de Cache

* React Query para cache de dados

* Memoização de componentes pesados

* Lazy loading de componentes

* Paginação server-side

### 9.2 Bundle Optimization

* Code splitting por rota

* Dynamic imports para componentes grandes

* Tree shaking automático

* Compressão de assets

### 9.3 Database Optimization

* Índices otimizados no Supabase

* Queries com select específicos

* Joins eficientes

* Limit/offset para paginação


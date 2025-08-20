# Guia de Implementação - Módulos Frontend

## 1. Estrutura Base dos Componentes

### 1.1 Layout Principal com Sidebar

```typescript
// src/components/layout/Sidebar.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  HomeIcon,
  UserGroupIcon,
  ChatBubbleLeftRightIcon,
  CalendarIcon,
  DocumentChartBarIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Contatos', href: '/contatos', icon: UserGroupIcon },
  { name: 'Atendimentos', href: '/atendimentos', icon: ChatBubbleLeftRightIcon },
  { name: 'Agenda', href: '/agenda', icon: CalendarIcon },
  { name: 'Relatórios', href: '/relatorios', icon: DocumentChartBarIcon },
];

export default function Sidebar() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${
        sidebarOpen ? 'block' : 'hidden'
      }`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="relative flex w-full max-w-xs flex-1 flex-col bg-white">
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button
              type="button"
              className="ml-1 flex h-10 w-10 items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              onClick={() => setSidebarOpen(false)}
            >
              <XMarkIcon className="h-6 w-6 text-white" />
            </button>
          </div>
          <SidebarContent pathname={pathname} />
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex min-h-0 flex-1 flex-col border-r border-gray-200 bg-white">
          <SidebarContent pathname={pathname} />
        </div>
      </div>

      {/* Mobile menu button */}
      <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:hidden">
        <button
          type="button"
          className="-m-2.5 p-2.5 text-gray-700 lg:hidden"
          onClick={() => setSidebarOpen(true)}
        >
          <Bars3Icon className="h-6 w-6" />
        </button>
      </div>
    </>
  );
}

function SidebarContent({ pathname }: { pathname: string }) {
  return (
    <div className="flex flex-1 flex-col overflow-y-auto pt-5 pb-4">
      <div className="flex flex-shrink-0 items-center px-4">
        <h1 className="text-xl font-semibold text-gray-900">Gestor Político</h1>
      </div>
      <nav className="mt-5 flex-1 space-y-1 px-2">
        {navigation.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md ${
                isActive
                  ? 'bg-gray-100 text-gray-900'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <item.icon className={`mr-3 h-6 w-6 flex-shrink-0 ${
                isActive ? 'text-gray-500' : 'text-gray-400 group-hover:text-gray-500'
              }`} />
              {item.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
```

### 1.2 Componente DataTable Avançado

```typescript
// src/components/shared/DataTable.tsx
'use client';

import { useState, useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  ColumnDef,
  SortingState,
  ColumnFiltersState,
} from '@tanstack/react-table';
import { ChevronUpDownIcon, ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/24/outline';

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  loading?: boolean;
  pagination?: {
    pageIndex: number;
    pageSize: number;
    pageCount: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
  };
  onRowClick?: (row: T) => void;
}

export default function DataTable<T>({
  data,
  columns,
  loading = false,
  pagination,
  onRowClick
}: DataTableProps<T>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    state: {
      sorting,
      columnFilters,
      pagination: pagination ? {
        pageIndex: pagination.pageIndex,
        pageSize: pagination.pageSize
      } : undefined
    },
    manualPagination: !!pagination,
    pageCount: pagination?.pageCount ?? -1,
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
        <table className="min-w-full divide-y divide-gray-300">
          <thead className="bg-gray-50">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th
                    key={header.id}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {header.isPlaceholder ? null : (
                      <div
                        className={`flex items-center space-x-1 ${
                          header.column.getCanSort() ? 'cursor-pointer select-none' : ''
                        }`}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        <span>
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </span>
                        {header.column.getCanSort() && (
                          <span className="text-gray-400">
                            {header.column.getIsSorted() === 'desc' ? (
                              <ChevronDownIcon className="h-4 w-4" />
                            ) : header.column.getIsSorted() === 'asc' ? (
                              <ChevronUpIcon className="h-4 w-4" />
                            ) : (
                              <ChevronUpDownIcon className="h-4 w-4" />
                            )}
                          </span>
                        )}
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {table.getRowModel().rows.map((row) => (
              <tr
                key={row.id}
                className={`hover:bg-gray-50 ${
                  onRowClick ? 'cursor-pointer' : ''
                }`}
                onClick={() => onRowClick?.(row.original)}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Paginação */}
      {pagination && (
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-700">
              Mostrando {pagination.pageIndex * pagination.pageSize + 1} a{' '}
              {Math.min((pagination.pageIndex + 1) * pagination.pageSize, data.length)} de{' '}
              {data.length} resultados
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => pagination.onPageChange(pagination.pageIndex - 1)}
              disabled={pagination.pageIndex === 0}
              className="px-3 py-1 text-sm border rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            <span className="text-sm text-gray-700">
              Página {pagination.pageIndex + 1} de {pagination.pageCount}
            </span>
            <button
              onClick={() => pagination.onPageChange(pagination.pageIndex + 1)}
              disabled={pagination.pageIndex >= pagination.pageCount - 1}
              className="px-3 py-1 text-sm border rounded disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Próxima
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
```

## 2. Módulo Contatos

### 2.1 Hook useContatos

```typescript
// src/hooks/useContatos.ts
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useEmpresa } from '@/hooks/useEmpresa';
import { toast } from 'react-hot-toast';

export interface Contato {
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

export interface FiltrosContato {
  nome?: string;
  email?: string;
  telefone?: string;
  status?: 'ativo' | 'inativo' | 'todos';
}

export function useContatos() {
  const { empresaId } = useEmpresa();
  const [contatos, setContatos] = useState<Contato[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  // Paginação
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Filtros
  const [filtros, setFiltros] = useState<FiltrosContato>({});

  const carregarContatos = useCallback(async () => {
    if (!empresaId) return;

    setLoading(true);
    setError(null);

    try {
      let query = supabase
        .from('contatos')
        .select('*', { count: 'exact' })
        .eq('empresa_id', empresaId);

      // Aplicar filtros
      if (filtros.nome) {
        query = query.ilike('nome', `%${filtros.nome}%`);
      }
      if (filtros.email) {
        query = query.ilike('email', `%${filtros.email}%`);
      }
      if (filtros.telefone) {
        query = query.or(`telefone.ilike.%${filtros.telefone}%,celular.ilike.%${filtros.telefone}%`);
      }
      if (filtros.status && filtros.status !== 'todos') {
        query = query.eq('status', filtros.status);
      }

      // Paginação
      const from = pageIndex * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);

      // Ordenação
      query = query.order('nome', { ascending: true });

      const { data, error, count } = await query;

      if (error) throw error;

      setContatos(data || []);
      setTotalCount(count || 0);
    } catch (err: any) {
      setError(err.message);
      toast.error('Erro ao carregar contatos');
    } finally {
      setLoading(false);
    }
  }, [empresaId, pageIndex, pageSize, filtros]);

  const criarContato = useCallback(async (dadosContato: Omit<Contato, 'id' | 'empresa_id' | 'created_at' | 'updated_at'>) => {
    if (!empresaId) return null;

    try {
      const { data, error } = await supabase
        .from('contatos')
        .insert({
          ...dadosContato,
          empresa_id: empresaId,
        })
        .select()
        .single();

      if (error) throw error;

      toast.success('Contato criado com sucesso!');
      await carregarContatos();
      return data;
    } catch (err: any) {
      toast.error('Erro ao criar contato');
      throw err;
    }
  }, [empresaId, carregarContatos]);

  const atualizarContato = useCallback(async (id: string, dadosContato: Partial<Contato>) => {
    if (!empresaId) return null;

    try {
      const { data, error } = await supabase
        .from('contatos')
        .update(dadosContato)
        .eq('id', id)
        .eq('empresa_id', empresaId)
        .select()
        .single();

      if (error) throw error;

      toast.success('Contato atualizado com sucesso!');
      await carregarContatos();
      return data;
    } catch (err: any) {
      toast.error('Erro ao atualizar contato');
      throw err;
    }
  }, [empresaId, carregarContatos]);

  const excluirContato = useCallback(async (id: string) => {
    if (!empresaId) return;

    try {
      const { error } = await supabase
        .from('contatos')
        .delete()
        .eq('id', id)
        .eq('empresa_id', empresaId);

      if (error) throw error;

      toast.success('Contato excluído com sucesso!');
      await carregarContatos();
    } catch (err: any) {
      toast.error('Erro ao excluir contato');
      throw err;
    }
  }, [empresaId, carregarContatos]);

  const buscarContatoPorId = useCallback(async (id: string) => {
    if (!empresaId) return null;

    try {
      const { data, error } = await supabase
        .from('contatos')
        .select('*')
        .eq('id', id)
        .eq('empresa_id', empresaId)
        .single();

      if (error) throw error;
      return data;
    } catch (err: any) {
      toast.error('Erro ao buscar contato');
      return null;
    }
  }, [empresaId]);

  useEffect(() => {
    carregarContatos();
  }, [carregarContatos]);

  return {
    contatos,
    loading,
    error,
    totalCount,
    pageIndex,
    pageSize,
    filtros,
    setPageIndex,
    setPageSize,
    setFiltros,
    carregarContatos,
    criarContato,
    atualizarContato,
    excluirContato,
    buscarContatoPorId,
  };
}
```

### 2.2 Página Lista de Contatos

```typescript
// src/app/contatos/page.tsx
'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ColumnDef } from '@tanstack/react-table';
import { PencilIcon, TrashIcon, EyeIcon, PlusIcon } from '@heroicons/react/24/outline';
import DataTable from '@/components/shared/DataTable';
import { useContatos, Contato } from '@/hooks/useContatos';
import StatusBadge from '@/components/ui/StatusBadge';
import Button from '@/components/ui/Button';
import FilterBar from '@/components/shared/FilterBar';
import ExportButton from '@/components/shared/ExportButton';

export default function ContatosPage() {
  const router = useRouter();
  const {
    contatos,
    loading,
    totalCount,
    pageIndex,
    pageSize,
    filtros,
    setPageIndex,
    setPageSize,
    setFiltros,
    excluirContato,
  } = useContatos();

  const columns = useMemo<ColumnDef<Contato>[]>(() => [
    {
      accessorKey: 'nome',
      header: 'Nome',
      cell: ({ row }) => (
        <div className="flex items-center">
          {row.original.foto_url && (
            <img
              className="h-8 w-8 rounded-full mr-3"
              src={row.original.foto_url}
              alt={row.original.nome}
            />
          )}
          <span className="font-medium">{row.original.nome}</span>
        </div>
      ),
    },
    {
      accessorKey: 'email',
      header: 'E-mail',
      cell: ({ row }) => row.original.email || '-',
    },
    {
      accessorKey: 'telefone',
      header: 'Telefone',
      cell: ({ row }) => row.original.telefone || row.original.celular || '-',
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => (
        <StatusBadge
          status={row.original.status}
          variant={row.original.status === 'ativo' ? 'success' : 'secondary'}
        >
          {row.original.status === 'ativo' ? 'Ativo' : 'Inativo'}
        </StatusBadge>
      ),
    },
    {
      id: 'acoes',
      header: 'Ações',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/contatos/${row.original.id}`);
            }}
            className="text-blue-600 hover:text-blue-900"
            title="Ver detalhes"
          >
            <EyeIcon className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              router.push(`/contatos/${row.original.id}/editar`);
            }}
            className="text-yellow-600 hover:text-yellow-900"
            title="Editar"
          >
            <PencilIcon className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (confirm(`Tem certeza que deseja excluir o contato "${row.original.nome}"?`)) {
                excluirContato(row.original.id);
              }
            }}
            className="text-red-600 hover:text-red-900"
            title="Excluir"
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ], [router, excluirContato]);

  const filtrosConfig = [
    {
      key: 'nome',
      label: 'Nome',
      type: 'text' as const,
      placeholder: 'Buscar por nome...',
    },
    {
      key: 'email',
      label: 'E-mail',
      type: 'text' as const,
      placeholder: 'Buscar por e-mail...',
    },
    {
      key: 'telefone',
      label: 'Telefone',
      type: 'text' as const,
      placeholder: 'Buscar por telefone...',
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select' as const,
      options: [
        { value: 'todos', label: 'Todos' },
        { value: 'ativo', label: 'Ativo' },
        { value: 'inativo', label: 'Inativo' },
      ],
    },
  ];

  return (
    <div className="lg:pl-64">
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="sm:flex sm:items-center">
          <div className="sm:flex-auto">
            <h1 className="text-2xl font-semibold text-gray-900">Contatos</h1>
            <p className="mt-2 text-sm text-gray-700">
              Gerencie todos os contatos da sua empresa.
            </p>
          </div>
          <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none space-x-2">
            <ExportButton
              data={contatos}
              filename="contatos"
              columns={[
                { key: 'nome', label: 'Nome' },
                { key: 'email', label: 'E-mail' },
                { key: 'telefone', label: 'Telefone' },
                { key: 'status', label: 'Status' },
              ]}
            />
            <Button
              onClick={() => router.push('/contatos/novo')}
              className="inline-flex items-center"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Novo Contato
            </Button>
          </div>
        </div>

        <div className="mt-8">
          <FilterBar
            filters={filtrosConfig}
            values={filtros}
            onChange={setFiltros}
          />
        </div>

        <div className="mt-8">
          <DataTable
            data={contatos}
            columns={columns}
            loading={loading}
            pagination={{
              pageIndex,
              pageSize,
              pageCount: Math.ceil(totalCount / pageSize),
              onPageChange: setPageIndex,
              onPageSizeChange: setPageSize,
            }}
            onRowClick={(contato) => router.push(`/contatos/${contato.id}`)}
          />
        </div>
      </div>
    </div>
  );
}
```

## 3. Módulo Atendimentos

### 3.1 Hook useAtendimentos

```typescript
// src/hooks/useAtendimentos.ts
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { useEmpresa } from '@/hooks/useEmpresa';
import { toast } from 'react-hot-toast';

export interface Atendimento {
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
  contato?: {
    id: string;
    nome: string;
    email?: string;
  };
  responsavel?: {
    id: string;
    nome: string;
  };
}

export interface FiltrosAtendimento {
  titulo?: string;
  responsavel_id?: string;
  status?: string;
  data_inicio?: string;
  data_fim?: string;
}

export function useAtendimentos() {
  const { empresaId } = useEmpresa();
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  // Paginação
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  // Filtros
  const [filtros, setFiltros] = useState<FiltrosAtendimento>({});

  const carregarAtendimentos = useCallback(async () => {
    if (!empresaId) return;

    setLoading(true);
    setError(null);

    try {
      let query = supabase
        .from('atendimentos')
        .select(`
          *,
          contato:contatos(id, nome, email),
          responsavel:usuarios(id, nome)
        `, { count: 'exact' })
        .eq('empresa_id', empresaId);

      // Aplicar filtros
      if (filtros.titulo) {
        query = query.ilike('titulo', `%${filtros.titulo}%`);
      }
      if (filtros.responsavel_id) {
        query = query.eq('responsavel_id', filtros.responsavel_id);
      }
      if (filtros.status) {
        query = query.eq('status', filtros.status);
      }
      if (filtros.data_inicio) {
        query = query.gte('data_atendimento', filtros.data_inicio);
      }
      if (filtros.data_fim) {
        query = query.lte('data_atendimento', filtros.data_fim);
      }

      // Paginação
      const from = pageIndex * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);

      // Ordenação
      query = query.order('data_atendimento', { ascending: false });

      const { data, error, count } = await query;

      if (error) throw error;

      setAtendimentos(data || []);
      setTotalCount(count || 0);
    } catch (err: any) {
      setError(err.message);
      toast.error('Erro ao carregar atendimentos');
    } finally {
      setLoading(false);
    }
  }, [empresaId, pageIndex, pageSize, filtros]);

  const criarAtendimento = useCallback(async (dadosAtendimento: Omit<Atendimento, 'id' | 'empresa_id' | 'created_at' | 'updated_at' | 'contato' | 'responsavel'>) => {
    if (!empresaId) return null;

    try {
      const { data, error } = await supabase
        .from('atendimentos')
        .insert({
          ...dadosAtendimento,
          empresa_id: empresaId,
        })
        .select(`
          *,
          contato:contatos(id, nome, email),
          responsavel:usuarios(id, nome)
        `)
        .single();

      if (error) throw error;

      toast.success('Atendimento criado com sucesso!');
      await carregarAtendimentos();
      return data;
    } catch (err: any) {
      toast.error('Erro ao criar atendimento');
      throw err;
    }
  }, [empresaId, carregarAtendimentos]);

  const atualizarAtendimento = useCallback(async (id: string, dadosAtendimento: Partial<Atendimento>) => {
    if (!empresaId) return null;

    try {
      const { data, error } = await supabase
        .from('atendimentos')
        .update(dadosAtendimento)
        .eq('id', id)
        .eq('empresa_id', empresaId)
        .select(`
          *,
          contato:contatos(id, nome, email),
          responsavel:usuarios(id, nome)
        `)
        .single();

      if (error) throw error;

      toast.success('Atendimento atualizado com sucesso!');
      await carregarAtendimentos();
      return data;
    } catch (err: any) {
      toast.error('Erro ao atualizar atendimento');
      throw err;
    }
  }, [empresaId, carregarAtendimentos]);

  const excluirAtendimento = useCallback(async (id: string) => {
    if (!empresaId) return;

    try {
      const { error } = await supabase
        .from('atendimentos')
        .delete()
        .eq('id', id)
        .eq('empresa_id', empresaId);

      if (error) throw error;

      toast.success('Atendimento excluído com sucesso!');
      await carregarAtendimentos();
    } catch (err: any) {
      toast.error('Erro ao excluir atendimento');
      throw err;
    }
  }, [empresaId, carregarAtendimentos]);

  useEffect(() => {
    carregarAtendimentos();
  }, [carregarAtendimentos]);

  return {
    atendimentos,
    loading,
    error,
    totalCount,
    pageIndex,
    pageSize,
    filtros,
    setPageIndex,
    setPageSize,
    setFiltros,
    carregarAtendimentos,
    criarAtendimento,
    atualizarAtendimento,
    excluirAtendimento,
  };
}
```

## 4. Componentes de Exportação e Impressão

### 4.1 Componente ExportButton

```typescript
// src/components/shared/ExportButton.tsx
'use client';

import { useState } from 'react';
import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ExportButtonProps {
  data: any[];
  filename: string;
  columns: { key: string; label: string }[];
  onExport?: () => void;
}

export default function ExportButton({ data, filename, columns, onExport }: ExportButtonProps) {
  const [exporting, setExporting] = useState(false);

  const exportToCSV = async () => {
    setExporting(true);
    onExport?.();

    try {
      // Preparar dados para exportação
      const csvData = data.map(item => {
        const row: any = {};
        columns.forEach(col => {
          row[col.label] = item[col.key] || '';
        });
        return row;
      });

      // Criar CSV
      const headers = columns.map(col => col.label).join(',');
      const rows = csvData.map(row => 
        columns.map(col => {
          const value = row[col.label];
          // Escapar aspas e quebras de linha
          return `"${String(value).replace(/"/g, '""')}"`;
        }).join(',')
      );
      
      const csvContent = [headers, ...rows].join('\n');
      
      // Download
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}_${format(new Date(), 'yyyy-MM-dd_HH-mm')}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Erro ao exportar:', error);
    } finally {
      setExporting(false);
    }
  };

  return (
    <button
      onClick={exportToCSV}
      disabled={exporting || data.length === 0}
      className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
      {exporting ? 'Exportando...' : 'Exportar CSV'}
    </button>
  );
}
```

### 4.2 Componente PrintButton

```typescript
// src/components/shared/PrintButton.tsx
'use client';

import { PrinterIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface PrintButtonProps {
  data: any[];
  title: string;
  columns: { key: string; label: string }[];
  onPrint?: () => void;
}

export default function PrintButton({ data, title, columns, onPrint }: PrintButtonProps) {
  const handlePrint = () => {
    onPrint?.();

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 20px;
              color: #333;
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
              border-bottom: 2px solid #333;
              padding-bottom: 10px;
            }
            .header h1 {
              margin: 0;
              font-size: 24px;
            }
            .header p {
              margin: 5px 0 0 0;
              color: #666;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
            }
            th, td {
              border: 1px solid #ddd;
              padding: 8px;
              text-align: left;
            }
            th {
              background-color: #f5f5f5;
              font-weight: bold;
            }
            tr:nth-child(even) {
              background-color: #f9f9f9;
            }
            .footer {
              margin-top: 30px;
              text-align: center;
              font-size: 12px;
              color: #666;
            }
            @media print {
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${title}</h1>
            <p>Gerado em ${format(new Date(), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}</p>
            <p>Total de registros: ${data.length}</p>
          </div>
          
          <table>
            <thead>
              <tr>
                ${columns.map(col => `<th>${col.label}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${data.map(item => `
                <tr>
                  ${columns.map(col => `<td>${item[col.key] || '-'}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
          
          <div class="footer">
            <p>Gestor Político SaaS - Relatório gerado automaticamente</p>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    
    // Aguardar carregamento e imprimir
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  return (
    <button
      onClick={handlePrint}
      disabled={data.length === 0}
      className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      <PrinterIcon className="h-4 w-4 mr-2" />
      Imprimir
    </button>
  );
}
```

## 5. Configuração de Dependências

### 5.1 package.json (dependências adicionais)

```json
{
  "dependencies": {
    "@tanstack/react-table": "^8.10.7",
    "@heroicons/react": "^2.0.18",
    "react-hook-form": "^7.47.0",
    "@hookform/resolvers": "^3.3.2",
    "zod": "^3.22.4",
    "react-hot-toast": "^2.4.1",
    "date-fns": "^2.30.0",
    "react-datepicker": "^4.21.0",
    "@types/react-datepicker": "^4.19.0"
  }
}
```

### 5.2 Configuração Tailwind (tailwind.config.js)

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
}
```

Este guia fornece a base completa para implementar os módulos solicitados, seguindo as melhores práticas de desenvolvimento React

"use client";
import { useState, type PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/hooks/useAuth";
import { EmpresaProvider } from "@/hooks/useEmpresa";
export default function Providers(props: PropsWithChildren<{}>) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <EmpresaProvider>
          {props.children}
        </EmpresaProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
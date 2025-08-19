"use client";
import { type PropsWithChildren } from "react";
export default function Guard(props: PropsWithChildren<{ allow: boolean; fallback?: JSX.Element }>) {
  if (!props.allow) { return props.fallback || <div className="p-6 text-red-600">Acesso negado.</div>; }
  return <>{props.children}</>;
}
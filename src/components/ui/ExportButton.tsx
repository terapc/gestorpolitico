"use client";

import { useState } from "react";
import { Download, Printer, FileText, FileSpreadsheet, Code } from "lucide-react";
import { cn } from "@/lib/utils";
import { exportToCSV, exportToJSON, ExportColumn, ExportOptions } from "@/utils/exportUtils";
import { printContent, PrintColumn, PrintOptions } from "@/utils/printUtils";

interface ExportButtonProps {
  data: any[];
  filename?: string;
  columns?: ExportColumn[];
  printColumns?: PrintColumn[];
  exportOptions?: ExportOptions;
  printOptions?: PrintOptions;
  onPrint?: () => void;
  className?: string;
  showExcel?: boolean;
  showJSON?: boolean;
}

export function ExportButton({
  data,
  filename = "export",
  columns,
  printColumns,
  exportOptions,
  printOptions,
  onPrint,
  className,
  showExcel = false,
  showJSON = false
}: ExportButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleExportCSV = () => {
    exportToCSV(data, columns, { filename, ...exportOptions });
    setIsOpen(false);
  };

  const handleExportJSON = () => {
    exportToJSON(data, { filename, ...exportOptions });
    setIsOpen(false);
  };

  const handlePrint = () => {
    if (onPrint) {
      onPrint();
    } else if (printColumns) {
      printContent(data, printColumns, printOptions);
    } else {
      window.print();
    }
    setIsOpen(false);
  };

  return (
    <div className={cn("relative", className)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      >
        <Download className="h-4 w-4" />
        Exportar
      </button>

      {isOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div className="absolute right-0 z-20 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg">
            <div className="py-1">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <FileText className="h-4 w-4" />
              Exportar CSV
            </button>
            
            {showExcel && (
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                title="Exportar como Excel (formato CSV compatível)"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Exportar Excel
              </button>
            )}
            
            {showJSON && (
              <button
                onClick={handleExportJSON}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                <Code className="h-4 w-4" />
                Exportar JSON
              </button>
            )}
            
            <div className="border-t border-gray-200 my-1"></div>
            
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              <Printer className="h-4 w-4" />
              Imprimir
            </button>
          </div>
          </div>
        </>
      )}
    </div>
  );
}
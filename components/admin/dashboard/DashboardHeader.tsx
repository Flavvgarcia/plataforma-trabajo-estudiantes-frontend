"use client";

import { useState } from "react";
import { ChevronDown, Download, Menu, Calendar } from "lucide-react";

interface DashboardHeaderProps {
  onOpenMobileSidebar: () => void;
}

export function DashboardHeader({
  onOpenMobileSidebar,
}: DashboardHeaderProps) {
  const [selectedRange, setSelectedRange] = useState("Últimos 30 días");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const ranges = [
    "Últimos 7 días",
    "Últimos 30 días",
    "Este trimestre",
    "Este año",
  ];

  return (
    <header className="flex flex-col gap-4 border-b border-[#E4E3F1] bg-white px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="rounded-lg border border-[#E4E3F1] p-2 text-[#4A4A68] hover:bg-[#F7F6FC] lg:hidden"
          aria-label="Abrir menú de navegación"
        >
          <Menu size={20} />
        </button>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#12122B] sm:text-3xl [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
            Panel de administración
          </h1>
          <p className="mt-0.5 text-sm text-[#6B7280]">
            Resumen de los últimos 30 días
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 rounded-xl border border-[#E4E3F1] bg-white px-3.5 py-2 text-sm font-medium text-[#12122B] shadow-2xs hover:bg-[#F7F6FC]"
          >
            <Calendar size={16} className="text-[#6B7280]" />
            <span>{selectedRange}</span>
            <ChevronDown size={15} className="text-[#6B7280]" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 z-20 mt-1.5 w-44 rounded-xl border border-[#E4E3F1] bg-white py-1 shadow-lg">
              {ranges.map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => {
                    setSelectedRange(range);
                    setDropdownOpen(false);
                  }}
                  className={`flex w-full px-4 py-2 text-left text-sm ${
                    range === selectedRange
                      ? "bg-[#EEEDFC] font-semibold text-[#3730A3]"
                      : "text-[#12122B] hover:bg-[#F7F6FC]"
                  }`}
                >
                  {range}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className="flex items-center gap-2 rounded-xl bg-[#3730A3] px-4 py-2 text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#2F298D]"
        >
          <Download size={16} />
          <span>Exportar reporte</span>
        </button>
      </div>
    </header>
  );
}

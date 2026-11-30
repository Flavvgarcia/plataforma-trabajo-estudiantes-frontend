import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { StudentLayout } from '@/components/navigation/StudentLayout';
import { EmpresaSidebar } from '@/components/empresa/vacantes/EmpresaSidebar';

export const metadata: Metadata = {
  title: 'Vacantes · Empresa | Talented',
  description:
    'Administra las ofertas laborales de tu empresa, publica nuevas vacantes y revisa candidatos por coincidencia.',
};

export default function EmpresaVacantesLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <StudentLayout>
      <div className="flex min-h-screen flex-col lg:flex-row">
        <EmpresaSidebar />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </StudentLayout>
  );
}

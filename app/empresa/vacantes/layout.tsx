import type { Metadata } from 'next';
import type { ReactNode } from 'react';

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
  return <>{children}</>;
}

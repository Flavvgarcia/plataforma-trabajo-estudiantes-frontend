import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { StudentLayout } from '@/components/navigation/StudentLayout';
import { StudentSidebar } from '@/components/navigation/StudentSidebar';

export const metadata: Metadata = {
  title: 'Vacantes | Talented',
  description:
    'Explora vacantes compatibles con tu perfil, revisa tus gaps y prepárate para postularte.',
};

export default function VacantesLayout({ children }: { children: ReactNode }) {
  return (
    <StudentLayout>
      <div className="flex min-h-screen">
        <StudentSidebar />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </StudentLayout>
  );
}

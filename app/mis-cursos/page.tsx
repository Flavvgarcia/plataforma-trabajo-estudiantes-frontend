import { Suspense } from "react";
import { MisCursosView } from "@/components/mis-cursos/MisCursosView";

export const metadata = {
  title: "Mis cursos | Talented",
  description: "Cursos cortos con IA para cerrar tus brechas y ganar insignias",
};

export default function MisCursosPage() {
  return (
    <Suspense fallback={<div aria-busy="true" className="esqueleto mx-auto h-64 w-full max-w-6xl rounded-2xl" />}>
      <MisCursosView />
    </Suspense>
  );
}

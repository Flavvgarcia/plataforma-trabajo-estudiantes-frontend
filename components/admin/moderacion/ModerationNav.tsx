import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";
import logo from "@/components/auth/assets/talented-logo.svg";

const links = [
  ["Resumen", "dashboard"], ["Vacantes", "detalle-vacante"], ["Usuarios", "usuarios"],
  ["Moderación", "moderacion"], ["Cursos con IA", "cursos"], ["Auditoría", "auditoria"],
];
function Navigation() {
  return <nav aria-label="Administración" className="grid gap-1">
    {links.map(([label, path]) => (
      <Link key={path} aria-current={path === "moderacion" ? "page" : undefined}
        href={`/admin/${path}`}
        className="rounded-xl px-3 py-3 text-sm hover:bg-[#f5f4fb] aria-[current=page]:bg-[#eeedfc] aria-[current=page]:font-bold">
        {label}
      </Link>
    ))}
  </nav>;
}
export function ModerationNav() {
  const brand = <div className="flex items-center gap-2.5 font-sans text-[22px] font-bold">
    <Image src={logo} width={36} height={36} alt="" />Talented
  </div>;
  return <>
    <aside className="sticky top-0 hidden h-dvh border-r border-[#e4e3f1] bg-white px-4 py-5 min-[850px]:block">
      <div className="px-2">{brand}</div>
      <p className="mb-1 mt-4 px-2 text-xs font-bold uppercase tracking-wide text-[#4a4a68]">Administración</p>
      <Navigation />
    </aside>
    <div className="relative z-10 flex items-center justify-between border-b border-[#e4e3f1] bg-white px-4 py-3 min-[850px]:hidden">
      {brand}
      <details>
        <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg px-2 py-2 text-sm font-semibold"><Menu size={18} />Menú</summary>
        <div className="absolute inset-x-0 top-full border-b border-[#e4e3f1] bg-white p-3 shadow-sm"><Navigation /></div>
      </details>
    </div>
  </>;
}

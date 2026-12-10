import type { Metadata } from "next";



export const metadata: Metadata = {
  title: "Talented · Tu primer empleo, con ventaja",
  description:
    "Accede a Talented como estudiante o empresa para conectar talento universitario con sus primeras oportunidades profesionales.",
};

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      className={`min-h-screen w-full bg-fondo text-tinta antialiased [color-scheme:light]`}
      style={{
        fontFamily:
          'var(--font-auth-body), "Inter", Arial, Helvetica, sans-serif',
      }}
    >
      {children}
    </div>
  );
}

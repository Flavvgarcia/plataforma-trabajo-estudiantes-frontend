import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { GoogleCallback } from "@/components/auth/GoogleCallback";

export const metadata: Metadata = {
  title: "Entrando · Talented",
};

export default function CallbackPage() {
  return (
    <AuthShell subtitle="Estamos confirmando tu cuenta">
      <GoogleCallback />
    </AuthShell>
  );
}

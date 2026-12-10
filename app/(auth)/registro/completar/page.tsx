import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Completa tu registro · Talented",
  description: "Termina de crear tu cuenta en Talented.",
};

export default function CompletarRegistroPage() {
  return (
    <AuthShell subtitle="Completa tu registro">
      <RegisterForm modo="completar" />
    </AuthShell>
  );
}

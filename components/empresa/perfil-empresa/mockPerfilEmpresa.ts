import type { CompanyProfile } from "./types";

export const INITIAL_COMPANY_PROFILE: CompanyProfile = {
  id: "emp-nova-software",
  name: "Nova Software",
  sector: "Software",
  size: "50–200 personas",
  city: "Morelia, Mich.",
  website: "https://nova.mx",
  description: "",
  logoUrl: null,
  verified: true,
  rating: 4.2,
  reviewsCount: 12,
};

export const SECTOR_SUGGESTIONS: readonly string[] = [
  "Software",
  "Tecnología de la información",
  "Fintech",
  "Consultoría",
  "Comercio electrónico",
  "Manufactura",
  "Salud",
  "Educación",
  "Marketing digital",
];

export const COMPANY_SIZE_SUGGESTIONS: readonly string[] = [
  "1–10 personas",
  "11–50 personas",
  "50–200 personas",
  "201–500 personas",
  "Más de 500 personas",
];

export const MAX_LOGO_BYTES = 2 * 1024 * 1024;
export const ALLOWED_LOGO_TYPES = new Set(["image/png", "image/jpeg"]);

export function getCompanyInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0);

  if (words.length === 0) return "EM";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

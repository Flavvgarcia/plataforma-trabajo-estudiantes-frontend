import type { CompanyProfile } from "./types";

export const EMPTY_COMPANY_PROFILE: CompanyProfile = {
  id: "",
  name: "",
  sector: "",
  size: "",
  city: "",
  website: "",
  description: "",
  logoUrl: null,
  verified: false,
  rating: 0,
  reviewsCount: 0,
};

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

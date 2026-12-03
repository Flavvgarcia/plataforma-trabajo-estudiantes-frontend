export interface CompanyProfileFormValues {
  name: string;
  sector: string;
  size: string;
  city: string;
  website: string;
  description: string;
  logoUrl: string | null;
}

export interface CompanyProfile extends CompanyProfileFormValues {
  id: string;
  verified: boolean;
  rating: number;
  reviewsCount: number;
}

export interface SaveCompanyProfileResult {
  ok: boolean;
  synced: boolean;
  profile: CompanyProfile;
  message?: string;
}

export interface LogoUploadResult {
  ok: boolean;
  logoUrl?: string;
  error?: string;
}

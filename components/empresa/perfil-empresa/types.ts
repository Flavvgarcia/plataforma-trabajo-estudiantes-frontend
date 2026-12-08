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

export type CompanyProfileErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "MISSING_API_URL"
  | "NETWORK_ERROR"
  | "VALIDATION_ERROR"
  | "UNKNOWN_ERROR";

export interface FetchCompanyProfileResult {
  ok: boolean;
  profile: CompanyProfile;
  errorCode?: CompanyProfileErrorCode;
  message?: string;
}

export interface SaveCompanyProfileResult {
  ok: boolean;
  synced: boolean;
  profile: CompanyProfile;
  errorCode?: CompanyProfileErrorCode;
  message?: string;
}

export interface LogoUploadResult {
  ok: boolean;
  logoUrl?: string | null;
  profile?: CompanyProfile;
  error?: string;
}

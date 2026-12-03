import { getCompanyInitials } from "./mockPerfilEmpresa";

interface CompanyAvatarProps {
  name: string;
  logoUrl: string | null;
  size?: "lg" | "md";
}

export function CompanyAvatar({
  name,
  logoUrl,
  size = "lg",
}: CompanyAvatarProps) {
  const dimensions = size === "lg" ? "h-[72px] w-[72px]" : "h-12 w-12";
  const initials = getCompanyInitials(name);

  return (
    <div
      className={`${dimensions} flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#EEEDFC] text-[18px] font-bold text-[#3730A3]`}
    >
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoUrl}
          alt={`Logo de ${name || "la empresa"}`}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
    </div>
  );
}

export type CandidateStatus = "nuevo" | "guardado" | "descartado";

export interface CandidateProfile {
  skills: string[];
  badges: string[];
  university: string;
  studies: string;
  languages: string[];
  experienceTitle: string;
  experienceDates: string;
  experienceDescription: string;
}

export interface Candidate {
  id: string;
  initials: string;
  name: string;
  headline: string;
  vacancy: string;
  match: number;
  shared: string;
  status: CandidateStatus;
  matchSummary: string;
  profile?: CandidateProfile;
}

export const candidates: Candidate[] = [
  {
    id: "maria-fernanda-lopez",
    initials: "MF",
    name: "María F. López",
    headline: "Ing. en Sistemas",
    vacancy: "Frontend Jr.",
    match: 92,
    shared: "Perfil completo",
    status: "nuevo",
    matchSummary: "Coincide en React, JavaScript y Git.",
    profile: {
      skills: ["React", "JavaScript", "Git", "SQL"],
      badges: ["React · 90 %", "TypeScript · 88 %"],
      university: "Instituto Tecnológico de Morelia",
      studies: "Ing. en Sistemas · 7.º semestre",
      languages: ["Español · Nativo", "Inglés · B2"],
      experienceTitle: "Residencia · Desarrollador web",
      experienceDates: "Ene – Jun 2026",
      experienceDescription: "Interfaces en React para un portal escolar.",
    },
  },
  {
    id: "jose-ramirez",
    initials: "JR",
    name: "José Ramírez",
    headline: "Ing. en Software",
    vacancy: "Frontend Jr.",
    match: 81,
    shared: "Solo habilidades",
    status: "guardado",
    matchSummary: "Coincidencia basada en las habilidades compartidas.",
  },
  {
    id: "ana-torres",
    initials: "AT",
    name: "Ana Torres",
    headline: "Ing. en Datos",
    vacancy: "Analista de Datos",
    match: 76,
    shared: "Solo habilidades",
    status: "nuevo",
    matchSummary: "Coincidencia basada en las habilidades compartidas.",
  },
  {
    id: "luis-perez",
    initials: "LP",
    name: "Luis Pérez",
    headline: "Ing. en Sistemas",
    vacancy: "Frontend Jr.",
    match: 68,
    shared: "Perfil completo",
    status: "nuevo",
    matchSummary: "Coincidencia basada en las habilidades compartidas.",
  },
  {
    id: "sofia-garcia",
    initials: "SG",
    name: "Sofía García",
    headline: "Ing. Informática",
    vacancy: "Soporte TI",
    match: 64,
    shared: "Solo habilidades",
    status: "guardado",
    matchSummary: "Coincidencia basada en las habilidades compartidas.",
  },
];

export function getCandidateById(id: string): Candidate | undefined {
  return candidates.find((candidate) => candidate.id === id);
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark, Mail } from "lucide-react";
import type { Candidate } from "./data";

interface CandidatoProfileViewProps {
  candidate: Candidate;
}

export function CandidatoProfileView({
  candidate,
}: CandidatoProfileViewProps) {
  const [isSaved, setIsSaved] = useState(candidate.status === "guardado");
  const [isDiscarded, setIsDiscarded] = useState(
    candidate.status === "descartado",
  );
  const [notice, setNotice] = useState("");

  return (
    <div className="w-full text-[#12122B]">
      <div className="w-full">
        <Link
          href="/empresa/candidatos"
          className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-lg text-[15px] font-bold text-[#3730A3] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Candidatos
        </Link>

        <div className="grid gap-3 md:grid-cols-[minmax(0,1.75fr)_minmax(220px,1fr)]">
          <section
            aria-labelledby="candidate-name"
            className="rounded-2xl border border-[#E4E3F1] bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EEEDFC] text-[15px] font-bold text-[#3730A3]">
                {candidate.initials}
              </span>
              <div className="min-w-0 flex-1">
                <h1
                  id="candidate-name"
                  className="text-2xl leading-tight font-semibold [font-family:var(--font-talented-grotesk,var(--font-geist-sans)),Arial,sans-serif]"
                >
                  {candidate.id === "maria-fernanda-lopez"
                    ? "María Fernanda López"
                    : candidate.name}
                </h1>
                <p className="mt-1 text-[13px] leading-5 text-[#4A4A68]">
                  {candidate.headline}
                  {candidate.profile && (
                    <>
                      {" · "}
                      {candidate.profile.university}
                      {" · Morelia, Mich."}
                    </>
                  )}
                </p>
              </div>
              <div
                aria-label={`Coincidencia del ${candidate.match} por ciento`}
                className="grid h-12 w-12 shrink-0 place-items-center rounded-full"
                style={{
                  background: `conic-gradient(#3730A3 0 ${candidate.match}%, #E4E3F1 ${candidate.match}% 100%)`,
                }}
              >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-[13px] font-bold">
                  {candidate.match}%
                </span>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={isSaved}
                onClick={() => setIsSaved((saved) => !saved)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-[#3730A3] bg-white px-3 text-[15px] font-bold text-[#3730A3] hover:bg-[#EEEDFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
              >
                <Bookmark aria-hidden="true" className="h-4 w-4" />
                {isSaved ? "Candidato guardado" : "Guardar candidato"}
              </button>
              <button
                type="button"
                onClick={() =>
                  setNotice(
                    "El contacto estará disponible cuando la persona comparta sus datos.",
                  )
                }
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-2 border-[#3730A3] bg-[#3730A3] px-3 text-[15px] font-bold text-white hover:bg-[#2E2785] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3730A3]"
              >
                <Mail aria-hidden="true" className="h-4 w-4" />
                Contactar
              </button>
              <button
                type="button"
                disabled={isDiscarded}
                onClick={() => setIsDiscarded(true)}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[#B42318] bg-white px-3 text-[15px] font-bold text-[#B42318] hover:bg-[#FDECEC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B42318] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDiscarded ? "Descartado" : "Descartar"}
              </button>
            </div>
            {notice && (
              <p
                role="status"
                className="mt-3 rounded-lg bg-[#EEEDFC] px-3 py-2 text-[13px] text-[#2E2785]"
              >
                {notice}
              </p>
            )}
          </section>

          <aside className="space-y-3 md:row-span-2">
            <section
              aria-labelledby="match-heading"
              className="rounded-2xl border border-[#E4E3F1] bg-white p-4 shadow-sm"
            >
              <p className="text-[13px] font-bold tracking-wide text-[#4A4A68]">
                COINCIDENCIA CON
              </p>
              <h2
                id="match-heading"
                className="mt-1 text-[18px] font-bold [font-family:var(--font-talented-grotesk,var(--font-geist-sans)),Arial,sans-serif]"
              >
                {candidate.vacancy}
              </h2>
              <p className="mt-1 text-4xl leading-tight font-bold text-[#3730A3] [font-family:var(--font-talented-grotesk,var(--font-geist-sans)),Arial,sans-serif]">
                {candidate.match} %
              </p>
              <p className="mt-1 text-[13px] leading-5 text-[#4A4A68]">
                {candidate.matchSummary}
              </p>
            </section>

            <section className="rounded-xl border border-[#3730A3] bg-[#EEEDFC] p-3 text-[13px] leading-5 text-[#2E2785]">
              <p>
                <strong>Privacidad.</strong> Solo ves lo que la persona decidió
                compartir contigo.
              </p>
            </section>
          </aside>

          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <section
                aria-labelledby="skills-heading"
                className="rounded-2xl border border-[#E4E3F1] bg-white p-4 shadow-sm"
              >
                <h2
                  id="skills-heading"
                  className="text-[19px] font-bold [font-family:var(--font-talented-grotesk,var(--font-geist-sans)),Arial,sans-serif]"
                >
                  Habilidades
                </h2>
                {candidate.profile ? (
                  <>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {candidate.profile.skills.map((skill) => (
                        <li
                          key={skill}
                          className="rounded-full bg-[#EEEDFC] px-2.5 py-1 text-xs font-bold text-[#2E2785]"
                        >
                          {skill}
                        </li>
                      ))}
                    </ul>
                    <h3 className="mt-2 text-[18px] font-bold [font-family:var(--font-talented-grotesk,var(--font-geist-sans)),Arial,sans-serif]">
                      Insignias
                    </h3>
                    <ul className="mt-1 flex flex-wrap gap-1.5">
                      {candidate.profile.badges.map((badge) => (
                        <li
                          key={badge}
                          className="rounded-full bg-[#EEEDFC] px-2.5 py-1 text-xs font-bold text-[#2E2785]"
                        >
                          {badge}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-2 text-[13px] leading-5 text-[#4A4A68]">
                      Las insignias no son certificaciones acreditadas.
                    </p>
                  </>
                ) : (
                  <p className="mt-2 text-[15px] text-[#4A4A68]">
                    El candidato no compartió esta información.
                  </p>
                )}
              </section>

              <section
                aria-labelledby="education-heading"
                className="rounded-2xl border border-[#E4E3F1] bg-white p-4 shadow-sm"
              >
                <h2
                  id="education-heading"
                  className="text-[19px] font-bold [font-family:var(--font-talented-grotesk,var(--font-geist-sans)),Arial,sans-serif]"
                >
                  Estudios
                </h2>
                {candidate.profile ? (
                  <>
                    <p className="mt-2 text-[15px]">
                      {candidate.profile.university}
                    </p>
                    <p className="mt-1 text-[13px] leading-5 text-[#4A4A68]">
                      {candidate.profile.studies}
                    </p>
                    <h3 className="mt-2 text-[18px] font-bold [font-family:var(--font-talented-grotesk,var(--font-geist-sans)),Arial,sans-serif]">
                      Idiomas
                    </h3>
                    <ul className="mt-1 flex flex-wrap gap-1.5">
                      {candidate.profile.languages.map((language) => (
                        <li
                          key={language}
                          className="rounded-full bg-[#EEEDFC] px-2.5 py-1 text-xs font-bold text-[#2E2785]"
                        >
                          {language}
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="mt-2 text-[15px] text-[#4A4A68]">
                    El candidato no compartió esta información.
                  </p>
                )}
              </section>
            </div>

            <section
              aria-labelledby="experience-heading"
              className="rounded-2xl border border-[#E4E3F1] bg-white p-4 shadow-sm"
            >
              <h2
                id="experience-heading"
                className="text-[19px] font-bold [font-family:var(--font-talented-grotesk,var(--font-geist-sans)),Arial,sans-serif]"
              >
                Experiencia
              </h2>
              {candidate.profile ? (
                <>
                  <p className="mt-2 text-[15px] font-bold">
                    {candidate.profile.experienceTitle}
                  </p>
                  <p className="mt-1 text-[13px] leading-5 text-[#4A4A68]">
                    {candidate.profile.experienceDates} ·{" "}
                    {candidate.profile.experienceDescription}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-[15px] text-[#4A4A68]">
                  El candidato no compartió esta información.
                </p>
              )}
            </section>

            <div className="grid gap-3 sm:grid-cols-2">
              {["Notas y proyectos", "Autoconocimiento"].map((section) => (
                <section
                  key={section}
                  className="rounded-2xl border border-dashed border-[#E4E3F1] bg-[#F3F2F9] p-4"
                >
                  <h2 className="text-[18px] font-bold">{section}</h2>
                  <p className="mt-2 text-[13px] leading-5 text-[#4A4A68]">
                    El candidato no compartió esta información.
                  </p>
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

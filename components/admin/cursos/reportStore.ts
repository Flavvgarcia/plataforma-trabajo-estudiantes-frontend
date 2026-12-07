"use client";

import { useMemo, useSyncExternalStore } from "react";
import { courses, initialReports, type CourseReport } from "./data";

const storageKey = "talented:admin:cursos:reports:v1";
const changeEvent = "talented:admin:cursos:reports";

function getSnapshot() {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function getServerSnapshot() {
  return null;
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) onChange();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(changeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(changeEvent, onChange);
  };
}

function isReport(value: unknown): value is CourseReport {
  if (!value || typeof value !== "object") return false;
  const report = value as Partial<CourseReport>;
  const course = courses.find(({ id }) => id === report.courseId);
  const lesson = report.lesson;

  return Boolean(
    course &&
    typeof report.id === "string" &&
    typeof report.title === "string" &&
    typeof report.description === "string" &&
    (lesson === null || (lesson !== undefined && Number.isInteger(lesson) && lesson > 0 && lesson <= course.lessons.length)) &&
    (report.regenerationNote === undefined || typeof report.regenerationNote === "string") &&
    (report.resolved === undefined || typeof report.resolved === "boolean"),
  );
}

function parseReports(raw: string | null): readonly CourseReport[] {
  if (raw === null) return initialReports;

  try {
    const reports: unknown = JSON.parse(raw);
    if (Array.isArray(reports)) {
      const validReports = new Map(reports.filter(isReport).map((report) => [report.id, report]));
      for (const report of initialReports) {
        if (!validReports.has(report.id)) validReports.set(report.id, report);
      }
      return Array.from(validReports.values());
    }
  } catch {
    return initialReports;
  }
  return initialReports;
}

export function useCourseReports() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => parseReports(raw), [raw]);
}

function writeReports(reports: readonly CourseReport[]) {
  window.localStorage.setItem(storageKey, JSON.stringify(reports));
  window.dispatchEvent(new Event(changeEvent));
}

export function saveReport(input: Omit<CourseReport, "id" | "resolved" | "regenerationNote">) {
  const report = { ...input, id: crypto.randomUUID() };
  writeReports([report, ...parseReports(getSnapshot())]);
  return report.id;
}

export function updateReport(id: string, action: { resolve: true } | { regenerationNote: string }) {
  const reports = parseReports(getSnapshot());
  const report = reports.find((item) => item.id === id);
  if (!report || report.resolved || ("regenerationNote" in action && report.regenerationNote)) {
    return false;
  }

  const updated = "resolve" in action ? { ...report, resolved: true } : { ...report, ...action };
  writeReports(reports.map((item) => item.id === id ? updated : item));
  return true;
}

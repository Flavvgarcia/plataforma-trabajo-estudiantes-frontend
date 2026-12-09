import type { Resume } from "./resume";
import { downloadResume } from "./resumeApi";

type Props = {
  cv: Resume;
  busy: boolean;
  onDownload: (download: () => Promise<void>) => void;
};

export default function ResumeDownloads({ cv, busy, onDownload }: Props) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {(["pdf", "docx"] as const).map(extension => (
        <button key={extension} disabled={busy} onClick={() => onDownload(() => downloadResume(cv, extension))}
          className="min-h-12 rounded-xl border-2 border-[#3930aa] bg-white px-2 text-sm font-bold text-[#3930aa] enabled:hover:bg-[#eeedfc] disabled:opacity-50">
          Descargar {extension === "pdf" ? "PDF" : "Word"}
        </button>
      ))}
    </div>
  );
}

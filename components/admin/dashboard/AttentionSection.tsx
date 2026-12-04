import { AttentionItem } from "./types";

interface AttentionSectionProps {
  items: AttentionItem[];
}

export function AttentionSection({ items }: AttentionSectionProps) {
  const getSeverityStyles = (severity: AttentionItem["severity"]) => {
    switch (severity) {
      case "danger":
        return {
          cardBorder: "border-[#FCA5A5] hover:border-[#F87171]",
          numberColor: "text-[#DC2626]",
          buttonClass:
            "border-[#DC2626] text-[#DC2626] hover:bg-red-50",
        };
      case "warning":
        return {
          cardBorder: "border-[#FCD34D] hover:border-[#FBBF24]",
          numberColor: "text-[#D97706]",
          buttonClass:
            "border-[#D97706] text-[#D97706] hover:bg-amber-50",
        };
      case "info":
      default:
        return {
          cardBorder: "border-[#E5D5C5] hover:border-[#D7BAA2]",
          numberColor: "text-[#92400E]",
          buttonClass:
            "border-[#92400E] text-[#92400E] hover:bg-amber-50",
        };
    }
  };

  return (
    <section aria-labelledby="attention-title" className="space-y-3.5">
      <h2
        id="attention-title"
        className="text-lg font-bold text-[#12122B] [font-family:var(--font-talented-grotesk),Arial,sans-serif]"
      >
        Requiere atención
      </h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {items.map((item) => {
          const styles = getSeverityStyles(item.severity);

          return (
            <div
              key={item.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-2xs transition-colors ${styles.cardBorder}`}
            >
              <div className="flex items-start justify-between">
                <span
                  className={`text-3xl font-bold ${styles.numberColor} [font-family:var(--font-talented-grotesk),Arial,sans-serif]`}
                >
                  {item.count}
                </span>

                <button
                  type="button"
                  className={`cursor-pointer rounded-lg border px-3.5 py-1 text-xs font-semibold transition-colors ${styles.buttonClass}`}
                >
                  {item.actionText}
                </button>
              </div>

              <div className="mt-4">
                <h3 className="text-sm font-bold text-[#12122B] sm:text-[15px]">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-xs text-[#6B7280]">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

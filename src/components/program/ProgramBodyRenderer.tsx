import { CheckCircle2, AlertCircle } from "lucide-react";

interface Section {
  heading: string | null;
  lines: string[];
}

function parseBodySections(body: string): Section[] {
  const rawLines = body.split("\n");
  const sections: Section[] = [];
  let current: Section = { heading: null, lines: [] };

  for (const rawLine of rawLines) {
    const line = rawLine.trim();
    if (line.startsWith("### ")) {
      if (current.heading || current.lines.length > 0) {
        sections.push(current);
      }
      current = { heading: line.replace(/^###\s+/, "").trim(), lines: [] };
    } else if (line.length > 0) {
      current.lines.push(line);
    }
  }

  if (current.heading || current.lines.length > 0) {
    sections.push(current);
  }

  return sections;
}

export function ProgramBodyRenderer({ body }: { body: string }) {
  const sections = parseBodySections(body);

  return (
    <div className="space-y-6">
      {sections.map((section, idx) => {
        const isNote = section.heading?.toLowerCase().includes("catatan");
        const isInvite = section.heading?.toLowerCase().includes("ajakan");

        return (
          <div
            key={idx}
            className={
              isNote
                ? "bg-amber-50/70 border border-amber-200 rounded-2xl p-4 sm:p-5 space-y-2"
                : isInvite
                ? "bg-brand-sky-soft/40 border border-brand-sky/30 rounded-2xl p-4 sm:p-5 space-y-2"
                : "space-y-2.5"
            }
          >
            {section.heading && (
              <h3
                className={`font-serif text-base sm:text-lg font-bold flex items-center gap-2 ${
                  isNote ? "text-amber-900" : "text-text-primary"
                }`}
              >
                {isNote && <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />}
                <span>{section.heading}</span>
              </h3>
            )}

            <div className="space-y-2">
              {section.lines.map((line, lIdx) => {
                if (line.startsWith("- ")) {
                  const text = line.slice(2).trim();
                  return (
                    <div key={lIdx} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-brand-sky-dark flex-shrink-0 mt-0.5" />
                      <span>{text}</span>
                    </div>
                  );
                }

                const numberedMatch = line.match(/^(\d+)\.\s+(.*)$/);
                if (numberedMatch) {
                  return (
                    <div key={lIdx} className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed">
                      <span className="w-5 h-5 rounded-full bg-brand-sky-soft text-brand-sky-dark text-[11px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                        {numberedMatch[1]}
                      </span>
                      <span>{numberedMatch[2]}</span>
                    </div>
                  );
                }

                return (
                  <p key={lIdx} className="text-sm sm:text-base text-slate-700 leading-relaxed">
                    {line}
                  </p>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

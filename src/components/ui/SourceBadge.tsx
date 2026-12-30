import { CheckCircle2, ExternalLink, Info } from "lucide-react";
import type { SourceAttribution } from "@/types/archive";

interface SourceBadgeProps {
 source: SourceAttribution;
}

export function SourceBadge({ source }: SourceBadgeProps) {
 const isUnavailable = source.claimType === "Unavailable";

 return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 bg-surface border border-hairline">
      <div className="flex items-start gap-2.5">
        {isUnavailable ? (
          <Info className="h-4 w-4 text-ink-muted shrink-0 mt-0.5" />
        ) : (
          <CheckCircle2 className="h-4 w-4 text-emerald-400/90 shrink-0 mt-0.5" />
        )}
        <div>
          <p className="text-sm text-ink-primary leading-snug">{source.sourceName}</p>
          <p className="text-xs tracking-normal text-ink-muted mt-0.5">
            {source.claimType ?? "Official"} · Verified {source.verificationDate}
          </p>
        </div>
      </div>
      {source.sourceUrl && (
        <a
 href={source.sourceUrl}
 target="_blank"
 rel="noopener noreferrer"
 className="inline-flex items-center gap-1.5 text-xs text-ink-secondary hover:text-crimson transition-colors shrink-0"
        >
          <span>Source</span>
          <ExternalLink className="h-3 w-3" />
        </a>
      )}
    </div>
  );
}

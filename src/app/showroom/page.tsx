import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Sparkles, Wrench } from "lucide-react";

export const metadata = {
  title: "3D Showroom — Work in Progress",
  description:
    "The interactive 3D Showroom is currently in the workshop while we source verified, licensed vehicle models.",
};

export default function ShowroomPage() {
  return (
    <main className="bg-[#f7f5f0] text-[#20211d] min-h-[calc(100vh-76px)] flex items-center justify-center px-5 py-16 font-sans">
      <div className="max-w-2xl w-full text-center">
        {/* Cute editorial garage-in-progress illustration */}
        <div className="mx-auto mb-8 max-w-[360px]">
          <svg
            viewBox="0 0 360 220"
            className="w-full h-auto"
            role="img"
            aria-label="A car silhouette tucked under a soft cover inside a workshop with sparkles"
          >
            {/* Soft cream backdrop oval */}
            <ellipse cx="180" cy="186" rx="140" ry="16" fill="#e5e1d6" />

            {/* Cute little floating wrench & sparkles */}
            <g className="text-[#b73529]">
              <path
                d="M72 62 l4 8 l8 4 l-8 4 l-4 8 l-4 -8 l-8 -4 l8 -4 z"
                fill="#b73529"
                opacity="0.85"
              />
              <circle cx="290" cy="56" r="5" fill="#b73529" opacity="0.7" />
              <path
                d="M276 80 l2.5 5 l5 2.5 l-5 2.5 l-2.5 5 l-2.5 -5 l-5 -2.5 l5 -2.5 z"
                fill="#20211d"
                opacity="0.45"
              />
              <circle cx="96" cy="40" r="3" fill="#20211d" opacity="0.35" />
            </g>

            {/* Cute traffic cone on the left */}
            <g transform="translate(56,144)">
              <polygon points="18,4 28,36 8,36" fill="#b73529" />
              <rect x="13" y="18" width="10" height="5" fill="#f7f5f0" rx="1" />
              <rect x="3" y="35" width="30" height="5" fill="#20211d" rx="2" />
            </g>

            {/* Cute draped car under a soft studio tarp */}
            <g>
              {/* Wheels peeking slightly under cover */}
              <circle cx="132" cy="172" r="18" fill="#20211d" />
              <circle cx="132" cy="172" r="8" fill="#d6d3ca" />
              <circle cx="242" cy="172" r="18" fill="#20211d" />
              <circle cx="242" cy="172" r="8" fill="#d6d3ca" />

              {/* Soft studio sheet / tarp body */}
              <path
                d="M84 166 C86 144, 102 128, 124 124 C138 100, 160 88, 192 88 C222 88, 240 100, 252 122 C274 126, 290 138, 292 166 Q268 174 252 168 Q228 176 196 168 Q166 176 136 168 Q108 176 84 166 Z"
                fill="#ffffff"
                stroke="#20211d"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              {/* Subtle sheet folds */}
              <path
                d="M142 124 C156 134, 168 148, 174 162"
                fill="none"
                stroke="#d6d3ca"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M234 122 C226 136, 222 148, 220 162"
                fill="none"
                stroke="#d6d3ca"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Cute sleepy eyes peeking on the sheet */}
              <path
                d="M116 146 Q123 152 130 146"
                fill="none"
                stroke="#20211d"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M144 146 Q151 152 158 146"
                fill="none"
                stroke="#20211d"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Rosy cheek dots */}
              <circle cx="110" cy="153" r="3.5" fill="#b73529" opacity="0.28" />
              <circle cx="164" cy="153" r="3.5" fill="#b73529" opacity="0.28" />

              {/* Little ribbon / tag pinned to the cover */}
              <g transform="translate(198,108) rotate(-8)">
                <rect
                  x="0"
                  y="0"
                  width="54"
                  height="22"
                  rx="11"
                  fill="#b73529"
                />
                <text
                  x="27"
                  y="14.5"
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                >
                  Soon!
                </text>
              </g>
            </g>

            {/* Little potted plant on right for warm garage vibes */}
            <g transform="translate(292,150)">
              <rect x="6" y="18" width="18" height="16" rx="2" fill="#c9c6bc" />
              <path d="M15 18 C10 10, 4 10, 4 4 C10 4, 15 10, 15 18 Z" fill="#5e6b54" />
              <path d="M15 18 C20 10, 26 8, 28 2 C21 3, 16 10, 15 18 Z" fill="#6f7e63" />
            </g>
          </svg>
        </div>

        {/* Status badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#d6d3ca] text-[13px] font-semibold text-[#b73529] mb-5">
          <Wrench className="h-3.5 w-3.5" />
          <span>Still in the garage</span>
          <Sparkles className="h-3.5 w-3.5" />
        </div>

        <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-[#20211d]">
          3D Showroom is warming up
        </h1>

        <p className="mt-4 text-base sm:text-lg text-[#56584e] leading-relaxed max-w-xl mx-auto">
          We pulled the 3D bay under a dust cover for now while we source accurate,
          properly licensed 3D models — no generic stand-in cars pretending to be the real thing.
        </p>

        <p className="mt-3 text-sm text-[#6d7065]">
          Meanwhile, our real-photo exterior &amp; interior galleries, specs, prices, and launch tracker are wide open.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#20211d] text-[#f7f5f0] text-sm font-medium hover:bg-[#b73529] transition-colors"
          >
            <span>Explore real cars</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
          <Link
            href="/manufacturers"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#c9c6bc] text-[#20211d] text-sm font-medium hover:border-[#20211d] transition-colors"
          >
            <span>Browse manufacturers</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-[#56584e] hover:text-[#20211d] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

import { useId, type CSSProperties, type ReactNode } from "react";

/**
 * A postage stamp: white perforated frame (CSS radial-gradient holes) around
 * an inked field. Purely presentational.
 */
export function Stamp({
  children,
  tone = "cyan",
  className = "",
  style,
}: {
  children: ReactNode;
  tone?: "cyan" | "navy" | "rose" | "sky" | "paper";
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`stamp stamp--${tone} ${className}`} style={style}>
      <div className="stamp__field">{children}</div>
    </div>
  );
}

/** Circular postmark with text running around the ring. */
export function Postmark({
  text,
  center,
  spin = false,
  wavy = false,
  className = "",
  size = 160,
}: {
  text: string;
  center?: ReactNode;
  spin?: boolean;
  wavy?: boolean;
  className?: string;
  size?: number;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <div className={`postmark ${spin ? "postmark--spin" : ""} ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="postmark__ring">
        <defs>
          <path id={`pm-${id}`} d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
        </defs>
        <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeWidth="3" />
        <circle cx="100" cy="100" r="56" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <text fontSize="15.5" fontWeight="700" fill="currentColor" direction="ltr">
          <textPath href={`#pm-${id}`} startOffset="0" textLength="458" lengthAdjust="spacing">
            {text.length < 26 ? text + text : text}
          </textPath>
        </text>
      </svg>
      {wavy && (
        <svg viewBox="0 0 200 80" className="postmark__wavy">
          {[14, 30, 46, 62].map((y) => (
            <path key={y} d={`M0 ${y} q 12.5 -9 25 0 t 25 0 t 25 0 t 25 0 t 25 0 t 25 0 t 25 0 t 25 0`} fill="none" stroke="currentColor" strokeWidth="3" />
          ))}
        </svg>
      )}
      {center && <div className="postmark__center">{center}</div>}
    </div>
  );
}

/** Small authored line icons (one stroke weight), used inside stamps. */
export type StampIconName = "till" | "receipt" | "school" | "heart" | "letter" | "bus" | "desk" | "bowl" | "pencil" | "house";

export function StampIcon({ name, className = "" }: { name: StampIconName; className?: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 64 64" className={`stamp-icon ${className}`} aria-hidden="true" focusable="false">
      {name === "till" && (
        <g {...common}>
          <rect x="10" y="30" width="44" height="22" rx="4" />
          <path d="M18 30V18h28v12M24 24h16M18 40h6M30 40h6M42 40h4M18 46h28" />
        </g>
      )}
      {name === "receipt" && (
        <g {...common}>
          <path d="M18 8h28v48l-4.7-3.5-4.6 3.5-4.7-3.5-4.7 3.5-4.6-3.5L18 56z" />
          <path d="M24 18h16M24 26h10" />
          <path d="M23 35h18" strokeWidth="6" stroke="currentColor" opacity=".35" />
          <path d="M24 44h16" />
        </g>
      )}
      {name === "school" && (
        <g {...common}>
          <path d="M8 26 32 14l24 12-24 12z" />
          <path d="M18 31v12c4 4 9 6 14 6s10-2 14-6V31M56 26v14" />
        </g>
      )}
      {name === "heart" && (
        <path
          d="M32 52S12 40 8.5 28.5C6 20.7 11 13 19 13c5.4 0 9.3 3 13 7.6C35.7 16 39.6 13 45 13c8 0 13 7.7 10.5 15.5C52 40 32 52 32 52z"
          {...common}
        />
      )}
      {name === "bus" && (
        <g {...common}>
          <rect x="8" y="14" width="48" height="30" rx="6" />
          <path d="M8 30h48M22 14v16M38 14v16" />
          <circle cx="19" cy="48" r="5" />
          <circle cx="45" cy="48" r="5" />
        </g>
      )}
      {name === "desk" && (
        <g {...common}>
          <path d="M8 24h48M14 24v26M50 24v26M14 38h36" />
          <path d="M24 24v-9h16v9" />
        </g>
      )}
      {name === "bowl" && (
        <g {...common}>
          <path d="M8 30h48c0 12-10 20-24 20S8 42 8 30z" />
          <path d="M24 22c0-4 4-4 4-8M34 22c0-4 4-4 4-8" />
        </g>
      )}
      {name === "pencil" && (
        <g {...common}>
          <path d="m14 50 4-14 26-26 10 10-26 26z" />
          <path d="m38 16 10 10M18 36l10 10" />
        </g>
      )}
      {name === "house" && (
        <g {...common}>
          <path d="M8 30 32 12l24 18" />
          <path d="M14 26v26h36V26" />
          <path d="M26 52V38h12v14" />
        </g>
      )}
      {name === "letter" && (
        <g {...common}>
          <rect x="8" y="16" width="48" height="34" rx="4" />
          <path d="m9 18 23 18 23-18" />
          <path d="M32 31c-2.5-2.6-6-1.4-6 1.6 0 2.8 6 6.4 6 6.4s6-3.6 6-6.4c0-3-3.5-4.2-6-1.6z" fill="currentColor" strokeWidth="0" />
        </g>
      )}
    </svg>
  );
}

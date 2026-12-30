import type { IconKey } from "@/game/types";
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Svg({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  UPGRADE ICONS                                                      */
/* ------------------------------------------------------------------ */

export function UpgradeIcon({
  icon,
  className,
}: {
  icon: IconKey;
  className?: string;
}) {
  switch (icon) {
    case "sibat":
      return (
        <Svg className={className} strokeWidth={2}>
          <path d="M4 20L17 7" />
          <path
            d="M13 3.5h7.5V11l-3.5-3.5z"
            fill="currentColor"
            stroke="none"
          />
          <path d="M4.5 15.5l4 4" strokeWidth={1.4} opacity={0.7} />
        </Svg>
      );
    case "kidlat":
      return (
        <Svg className={className}>
          <path
            d="M13.5 2L5 13.5h6L9.5 22 19 10h-6.5z"
            fill="currentColor"
            stroke="none"
          />
        </Svg>
      );
    case "alibata":
      return (
        <Svg className={className}>
          <circle
            cx="12"
            cy="12"
            r="8.2"
            strokeDasharray="5 3.5"
            strokeWidth={2}
          />
          <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
          <circle cx="12" cy="3.8" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="20.2" cy="12" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="12" cy="20.2" r="1.2" fill="currentColor" stroke="none" />
          <circle cx="3.8" cy="12" r="1.2" fill="currentColor" stroke="none" />
        </Svg>
      );
    case "apoy":
      return (
        <Svg className={className}>
          <path
            d="M12 2.5c.8 3.6 5 5 5 9.6a5 5 0 0 1-10 0c0-2 .9-3.3 2-4.4.1 2 .9 3 2 3.2-.2-3.6-.9-5.6 1-8.4z"
            fill="currentColor"
            stroke="none"
          />
          <path
            d="M12 14.2c.9 1 2 1.7 2 3.1a2 2 0 0 1-4 0c0-1.2.9-1.9 2-3.1z"
            fill="#1c1208"
            stroke="none"
            opacity={0.55}
          />
        </Svg>
      );
    case "kulintang":
      return (
        <Svg className={className}>
          <circle cx="12" cy="12.5" r="8.5" strokeWidth={2} />
          <circle cx="12" cy="12.5" r="4.6" strokeWidth={1.6} />
          <circle cx="12" cy="12.5" r="1.6" fill="currentColor" stroke="none" />
          <path d="M9 2.2h6" strokeWidth={2} />
          <path d="M12 2.2v1.8" strokeWidth={2} />
        </Svg>
      );
    case "tapang":
      return (
        <Svg className={className}>
          <circle cx="12" cy="12" r="3.6" fill="currentColor" stroke="none" />
          <path
            d="M12 1.5v3.2M12 19.3v3.2M1.5 12h3.2M19.3 12h3.2M4.6 4.6l2.3 2.3M17.1 17.1l2.3 2.3M19.4 4.6l-2.3 2.3M6.9 17.1l-2.3 2.3"
            strokeWidth={2.2}
          />
        </Svg>
      );
    case "bilis":
      return (
        <Svg className={className} strokeWidth={2}>
          <path d="M3 8h10.5a2.8 2.8 0 1 0-2.8-2.8" />
          <path d="M3 12.5h14.5a2.8 2.8 0 1 1-2.8 2.8" />
          <path d="M3 17h7a2.3 2.3 0 1 1-2.3 2.3" />
        </Svg>
      );
    case "buhay":
      return (
        <Svg className={className}>
          <path
            d="M12 20.5S3.5 15.4 3.5 9.4A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.5 2.4c0 6-8.5 11.1-8.5 11.1z"
            fill="currentColor"
            stroke="none"
          />
          <path
            d="M6.5 12h3l1.5-3 2.2 5.5 1.5-2.5h2.8"
            stroke="#1c1208"
            strokeWidth={1.8}
          />
        </Svg>
      );
    case "alipato":
      return (
        <Svg className={className}>
          <path
            d="M11 2.5l2 6.3 6.3 2-6.3 2-2 6.3-2-6.3-6.3-2 6.3-2z"
            fill="currentColor"
            stroke="none"
          />
          <path
            d="M18.5 15l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z"
            fill="currentColor"
            stroke="none"
          />
        </Svg>
      );
    case "galaw":
      return (
        <Svg className={className}>
          <circle cx="12" cy="13.5" r="7.2" strokeWidth={2} />
          <path d="M12 13.5V9.5M12 13.5l3 2" strokeWidth={2} />
          <path d="M9.5 2.5h5M12 2.5v3.6" strokeWidth={2} />
        </Svg>
      );
    case "balat":
      return (
        <Svg className={className}>
          <path
            d="M12 2.8l7.5 2.9v5.8c0 4.7-3.1 7.9-7.5 9.7-4.4-1.8-7.5-5-7.5-9.7V5.7z"
            fill="currentColor"
            stroke="none"
          />
          <path
            d="M8.5 12l2.5 2.5 4.7-5"
            stroke="#1c1208"
            strokeWidth={2}
          />
        </Svg>
      );
    case "puso":
      return (
        <Svg className={className}>
          <path
            d="M10 20.5S2.5 15.7 2.5 10.2A3.9 3.9 0 0 1 10 8.1a3.9 3.9 0 0 1 7.5 2.1c0 5.5-7.5 10.3-7.5 10.3z"
            fill="currentColor"
            stroke="none"
          />
          <path d="M18.5 3v6M15.5 6h6" strokeWidth={2.2} />
        </Svg>
      );
    case "kampilan":
      return (
        <Svg className={className} strokeWidth={2}>
          <path d="M4 20l5-5" />
          <path
            d="M8 14c2.5-1 4.5-3 6-6 1.2-2.4 3.5-4.5 7-6-1 4-3 7-6 9-2 1.5-4.3 2.5-6 3z"
            fill="currentColor"
            stroke="none"
          />
          <path d="M6.5 15.5l2.5 2.5" strokeWidth={1.6} />
          <circle cx="4.5" cy="19.5" r="1.3" fill="currentColor" stroke="none" />
        </Svg>
      );
    case "pana":
      return (
        <Svg className={className} strokeWidth={2}>
          <path d="M3 21L17 7" />
          <path d="M13 3l8 0 0 8" />
          <path d="M13 11l8-8" />
          <path d="M3 21l4.5-1.5M3 21l1.5-4.5" strokeWidth={1.5} opacity={0.75} />
        </Svg>
      );
    case "kris":
      return (
        <Svg className={className} strokeWidth={2}>
          <path d="M3 19c4-1 5-5 9-4s4-4 9-6" />
          <path
            d="M13 10c2 3 5 2 8-1-3 0-5 0-8 1z"
            fill="currentColor"
            stroke="none"
          />
          <path d="M2 21l3-2" strokeWidth={2.4} />
          <path d="M5 17l2.5 2.5" strokeWidth={1.5} opacity={0.8} />
        </Svg>
      );
    case "batingaw":
      return (
        <Svg className={className} strokeWidth={2}>
          <path d="M5 17c1.5-1.2 2-3 2.2-5.2C7.5 8 9.3 5.5 12 4.5c2.7 1 4.5 3.5 4.8 7.3.2 2.2.7 4 2.2 5.2z" />
          <path d="M4 17h16" />
          <path d="M10 20a2 2 0 0 0 4 0" />
          <path d="M12 2v2.5" strokeWidth={2.2} />
        </Svg>
      );
    case "yelo":
      return (
        <Svg className={className} strokeWidth={2}>
          <path d="M12 2v20M3.3 7l17.4 10M20.7 7L3.3 17" />
          <path d="M9 4l3 2.4L15 4M9 20l3-2.4 3 2.4" strokeWidth={1.6} />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        </Svg>
      );
    case "kritiko":
      return (
        <Svg className={className} strokeWidth={2}>
          <circle cx="12" cy="12" r="7.5" />
          <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
          <path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4" strokeWidth={2.2} />
        </Svg>
      );
    case "sipsip":
      return (
        <Svg className={className}>
          <path
            d="M12 2.5c3.6 4.5 6.5 7.8 6.5 11.5a6.5 6.5 0 0 1-13 0c0-3.7 2.9-7 6.5-11.5z"
            fill="currentColor"
            stroke="none"
          />
          <path d="M9 14.5a3 3 0 0 0 3 3" stroke="#1c1208" strokeWidth={1.8} />
        </Svg>
      );
    case "lawak":
      return (
        <Svg className={className} strokeWidth={2}>
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="10" strokeDasharray="4 3" opacity={0.85} />
          <path d="M12 2v3M22 12h-3M12 22v-3M2 12h3" strokeWidth={1.6} />
        </Svg>
      );
  }
}

/* ------------------------------------------------------------------ */
/*  UI ICONS                                                           */
/* ------------------------------------------------------------------ */

export function PauseIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="6" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none" />
      <rect x="14" y="4.5" width="4" height="15" rx="1.2" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function SoundOnIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"
        fill="currentColor"
        stroke="none"
      />
      <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11" />
    </Svg>
  );
}

export function SoundOffIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M4 9.5v5h3.5L12 18V6L7.5 9.5z"
        fill="currentColor"
        stroke="none"
      />
      <path d="M16 9.5l5 5M21 9.5l-5 5" />
    </Svg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M20.2 14.6A8.6 8.6 0 0 1 9.4 3.8a8.6 8.6 0 1 0 10.8 10.8z"
        fill="currentColor"
        stroke="none"
      />
    </Svg>
  );
}

export function RestartIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 12a8 8 0 1 0 2.5-5.8" />
      <path d="M4 4v4.5h4.5" />
    </Svg>
  );
}

export function ShareIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="8.5" y="8.5" width="11.5" height="12" rx="2.2" />
      <path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5" />
    </Svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4.5 12.5l5 5 10-11" strokeWidth={2.4} />
    </Svg>
  );
}

export function FlameIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path
        d="M12 2.5c.8 3.6 5 5 5 9.6a5 5 0 0 1-10 0c0-2 .9-3.3 2-4.4.1 2 .9 3 2 3.2-.2-3.6-.9-5.6 1-8.4z"
        fill="currentColor"
        stroke="none"
      />
    </Svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M19 12H5M11 18l-6-6 6-6" />
    </Svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  );
}

export function FullscreenIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
    </Svg>
  );
}

export function FullscreenExitIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
    </Svg>
  );
}

export function CoinIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.6" />
      <circle cx="12" cy="12" r="4.6" fill="currentColor" stroke="none" />
      <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2" strokeWidth={1.6} />
    </Svg>
  );
}

export function LockIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="5" y="10.5" width="14" height="10" rx="2.4" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      <circle cx="12" cy="15.5" r="1.6" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function SwordsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 4h4l9 9M4 4l1 4 8.5 8.5M20 4h-4l-3.5 3.5" />
      <path d="M6 14l-2 2 2 2 2-2M15 13l4 4M17 17l2 2M20 20l-2-2" />
    </Svg>
  );
}

export function InfinityIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M8.5 9a4 4 0 1 0 0 6c2.5 0 3.5-3 7-3a4 4 0 1 1 0 6c-3.5 0-4.5-3-7-3" />
    </Svg>
  );
}

export function BookIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 5.5C6.5 4.5 9.5 4.6 12 6c2.5-1.4 5.5-1.5 8-.5V19c-2.5-1-5.5-.9-8 .5-2.5-1.4-5.5-1.5-8-.5z" />
      <path d="M12 6v13.5" />
    </Svg>
  );
}

export function BagIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5.5 9.5h13l-1.2 10.2H6.7z" />
      <path d="M8.6 9.5V8a3.4 3.4 0 0 1 6.8 0v1.5" />
    </Svg>
  );
}

export function MapIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </Svg>
  );
}

export function TrophyIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M7 4h10v5a5 5 0 0 1-10 0z" />
      <path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" />
      <path d="M12 14v3M8.5 20h7M10 17h4l.8 3H9.2z" />
    </Svg>
  );
}

export function BoltIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M13 2L5 13h5.5L9 22l9-12h-5.5z" />
    </Svg>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 2.8l7.5 2.9v5.8c0 4.7-3.1 7.9-7.5 9.7-4.4-1.8-7.5-5-7.5-9.7V5.7z" />
      <path d="M8.8 12l2.3 2.3 4.3-4.6" />
    </Svg>
  );
}

export function HeartIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 20.5S3.5 15.4 3.5 9.4A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8.5 2.4c0 6-8.5 11.1-8.5 11.1z" />
    </Svg>
  );
}

export function CompassIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </Svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c.8-4 3.6-6 7.5-6s6.7 2 7.5 6" />
    </Svg>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="3.1" />
      <path d="M12 2.8v2.4M12 18.8v2.4M4.2 7.5l2.1 1.2M17.7 15.3l2.1 1.2M4.2 16.5l2.1-1.2M17.7 8.7l2.1-1.2" />
      <circle cx="12" cy="12" r="6.8" strokeDasharray="2.2 2.2" />
    </Svg>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3.5v11" />
      <path d="M7.5 10.5L12 15l4.5-4.5" />
      <path d="M4.5 19.5h15" />
    </Svg>
  );
}

export function UploadIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 15.5v-11" />
      <path d="M7.5 8.5L12 4l4.5 4.5" />
      <path d="M4.5 19.5h15" />
    </Svg>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8z" />
    </Svg>
  );
}

export function InfoIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.6v.4" />
    </Svg>
  );
}

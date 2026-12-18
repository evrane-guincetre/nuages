// Petites icônes au trait (SVG), sans bibliothèque externe
type P = { className?: string };
const base = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const IconeCiel = (p: P) => (
  <svg {...base} {...p}>
    <path d="M7 18h10a4 4 0 0 0 .6-7.96A5.5 5.5 0 0 0 7.1 9.6 4.2 4.2 0 0 0 7 18Z" />
  </svg>
);
export const IconeGrille = (p: P) => (
  <svg {...base} {...p}>
    <rect x="4" y="4" width="7" height="7" rx="2" />
    <rect x="13" y="4" width="7" height="7" rx="2" />
    <rect x="4" y="13" width="7" height="7" rx="2" />
    <rect x="13" y="13" width="7" height="7" rx="2" />
  </svg>
);
export const IconeCategories = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 7h16M4 12h10M4 17h13" />
    <circle cx="19" cy="12" r="1.2" />
  </svg>
);
export const IconeFrise = (p: P) => (
  <svg {...base} {...p}>
    <path d="M3 12h18" />
    <circle cx="6" cy="12" r="2" />
    <circle cx="13" cy="12" r="2" />
    <circle cx="19" cy="12" r="1.5" />
    <path d="M6 10V6M13 14v4" />
  </svg>
);
export const IconeEtoile = (p: P) => (
  <svg {...base} {...p}>
    <path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 16.4l-4.8 2.5.9-5.4-3.9-3.8 5.4-.8Z" />
  </svg>
);
export const IconeProgression = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 19V11M10 19V6M16 19v-5M21 19H3" />
  </svg>
);
export const IconeHistorique = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5" />
    <path d="M4 4v4.5h4.5M12 8v4l3 2" />
  </svg>
);
export const IconeNotes = (p: P) => (
  <svg {...base} {...p}>
    <path d="M6 4h9l4 4v12H6z" />
    <path d="M14.5 4v4.5H19M9 13h7M9 16.5h5" />
  </svg>
);
export const IconeReglages = (p: P) => (
  <svg {...base} {...p}>
    <path d="M5 7h9M18 7h1M5 17h1M10 17h9" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="8" cy="17" r="2" />
  </svg>
);
export const IconeAgrandir = (p: P) => (
  <svg {...base} {...p}>
    <path d="M14 5h5v5M19 5l-6 6M10 19H5v-5M5 19l6-6" />
  </svg>
);
export const IconeFermer = (p: P) => (
  <svg {...base} {...p}>
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);
export const IconeZoomPlus = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const IconeZoomMoins = (p: P) => (
  <svg {...base} {...p}>
    <path d="M5 12h14" />
  </svg>
);
export const IconePlus = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="6" cy="12" r="1.3" />
    <circle cx="12" cy="12" r="1.3" />
    <circle cx="18" cy="12" r="1.3" />
  </svg>
);
export const IconeActualiser = (p: P) => (
  <svg {...base} width={17} height={17} {...p}>
    <path d="M20 12a8 8 0 1 1-2.3-5.6" />
    <path d="M20 4v4.5h-4.5" />
  </svg>
);
export const IconePartager = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 15V4M8 7.5 12 3.5l4 4" />
    <path d="M7.5 11H6v9h12v-9h-1.5" />
  </svg>
);
export const IconeCoeur = ({ plein, ...p }: P & { plein?: boolean }) => (
  <svg {...base} {...p} fill={plein ? "currentColor" : "none"}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />
  </svg>
);
export const IconeRetour = (p: P) => (
  <svg {...base} {...p}>
    <path d="m14.5 6-6 6 6 6" />
  </svg>
);
export const IconeHautParleur = (p: P) => (
  <svg {...base} width={17} height={17} {...p}>
    <path d="M4 10v4h3.5L12 18V6L7.5 10Z" />
    <path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10" />
  </svg>
);
export const IconeChevron = (p: P) => (
  <svg {...base} width={16} height={16} {...p}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);
export const IconeNuagePetit = (p: P) => (
  <svg {...base} width={15} height={15} {...p}>
    <path d="M7 18h10a4 4 0 0 0 .6-7.96A5.5 5.5 0 0 0 7.1 9.6 4.2 4.2 0 0 0 7 18Z" />
  </svg>
);

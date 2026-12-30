import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

// Decorative, fictional campus scene. The path is not a real distance estimate.
export default function CampusRoute({ category }: { category: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const quiet = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: frame,
    offset: ["start end", "center center"],
  });
  const crop = useTransform(scrollYProgress, [0, 1], ["inset(0% 6% 0% 6%)", "inset(0% 0% 0% 0%)"]);
  const rise = useTransform(scrollYProgress, [0, 1], [38, 0]);
  const travel = useTransform(scrollYProgress, [0, 1], [0, 270]);
  const sign = category === "Minuman" ? "KOPI" : category === "Konsumsi" ? "NASI" : "CETAK";

  return (
    <motion.div ref={frame} className="sk-land" aria-hidden="true"
      style={quiet ? {} : { clipPath: crop }}>
      <svg viewBox="0 0 1440 290" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
        <defs>
          <pattern id="sk-grid" width="18" height="42" patternUnits="userSpaceOnUse">
            <rect x="2" y="4" width="12" height="32" fill="#f8f7f2"/>
            <path d="M8 2v35m-6-24h14" stroke="currentColor" />
          </pattern>
          <pattern id="sk-specks" width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.8" />
          </pattern>
          <g id="sk-tree">
            <path d="M-8 0l5-46-21-22 22 16 4-34 4 41 18-14L6-37 9 0Z"/>
            <path d="M-40-55C-62-70-35-95-22-97c-4-28 38-36 49-9 24 0 28 34 13 41-2 17-21 22-35 15L3-89-5-59l-20-16 16 22c-14 10-29 7-31-2Z"/>
          </g>
          <g id="sk-palm">
            <path d="M0 0Q6-73-12-132Q9-83 10 0ZM-12-127Q-40-152-64-111Q-30-128-12-127Q-53-119-44-76Q-31-103-12-127Q-23-90 4-88Q-5-112-12-127Q20-128 45-94Q37-139-12-127Q10-145 30-148Q9-163-12-127Q-13-164-43-164Z"/>
          </g>
          <g id="sk-bike">
            <g stroke="currentColor" strokeWidth="4" fill="#f8f7f2">
              <circle cx="0" cy="0" r="10"/><circle cx="49" cy="0" r="10"/>
              <path d="M49 0L39-31h-8"/>
            </g>
            <path d="M-6-23h32l7 15 9-15 6 7-10 17H0Q-17-5-6-23"/>
            <circle cx="23" cy="-49" r="8"/>
            <path d="M13-23q0-22 10-19l14 12-4 4-9-6 2 11Z"/>
            <rect x="-14" y="-40" width="23" height="19" rx="3" fill="#d4f54a" stroke="currentColor" strokeWidth="2"/>
          </g>
        </defs>
        <motion.g style={quiet ? {} : { y: rise }}>
          <circle cx="842" cy="147" r="98" fill="#d4f54a"/>
          <path fill="#d8e1cd" d="M0 170L215 73 302 126 475 45 593 135 662 114 915 185 1187 55 1440 157V236H0Z"/>
          <path fill="url(#sk-specks)" opacity=".48" d="M0 206L475 45 362 150 574 191 679 152 802 194 1187 55 1101 148 1440 128V225H0Z"/>
          <path d="M0 188Q204 102 399 152T735 170T1020 167T1440 107V229H0Z" fill="#a4bfa2"/>
          <path fill="none" stroke="currentColor" strokeWidth="2.5" d="M633 83q10-2 16 6 5-9 16-10M683 62q9-2 14 5 3-8 13-9M932 84q7 0 11 6 4-8 12-8"/>
        </motion.g>
        <use href="#sk-tree" transform="translate(525 221) scale(.8)"/>
        <use href="#sk-tree" transform="translate(896 221) scale(.64)"/>
        <use href="#sk-palm" transform="translate(1248 228) scale(1.17)"/>
        <path d="M0 158Q89 126 174 207T362 215Q518 170 708 212Q887 172 1074 216Q1336 128 1440 161V233H0Z"/>
        <g transform="translate(353 225)">
          <path d="M-135 0v-74h270V0Z"/>
          <path d="M-139-76l24-22h232l23 22Z"/>
          <path d="M-128-66h256v63h-256Z" fill="url(#sk-grid)"/>
          <path d="M-56 0v-118H56V0Z"/>
          <path d="M-83-113Q-20-136 0-185Q20-136 83-113Z"/>
          <path d="M-59-114Q-21-126 0-165Q21-126 59-114Z" fill="url(#sk-specks)" stroke="#f8f7f2" strokeWidth="2"/>
          <circle cy="-133" r="10" fill="#f8f7f2"/>
          <path d="M0-141v8l6 3" fill="none" stroke="currentColor" strokeWidth="2"/>
          <path d="M-51-81h102v79h-102Z" fill="#f8f7f2"/>
          <path d="M-45 0v-59a10 10 0 0120 0V0ZM-17 0v-54a17 17 0 0134 0V0ZM25 0v-59a10 10 0 0120 0V0Z"/>
          <text y="-91" fontWeight="bold" letterSpacing="3" textAnchor="middle" fill="#f8f7f2" fontSize="14">KAMPUS</text>
        </g>
        <g transform="translate(1080 225)">
          <path d="M-116 0v-94h232V0Z"/>
          <rect x="-90" y="-138" width="180" height="42" rx="4" stroke="currentColor" strokeWidth="5" fill="#d4f54a"/>
          <text y="-109" fontSize="23" fontWeight="900" letterSpacing="5" textAnchor="middle">{sign}</text>
          <path d="M-104-62h138v44h-138Zm160 0h49V0H56Z" fill="#f8f7f2"/>
          <path d="M-96-18v-20h26v20m16 0v-30h19v30m5 0v-20h29v20M3-17v-13h21v13M63 0v-54h36V0Z"/>
          <path d="M-117-98h234l16 33h-266Z" fill="#f8f7f2" stroke="currentColor" strokeWidth="4"/>
          {Array.from({length: 7}, (_,i) => (
            <path key={i} transform={"translate(" + (i*40-120) + " 0)"} d="M-8-96H8L12-65Q0-49-12-65Z"/>
          ))}
        </g>
        <use href="#sk-palm" transform="translate(170 226) scale(.95)"/>
        <use href="#sk-tree" transform="translate(110 233) scale(1.45)"/>
        <use href="#sk-tree" transform="translate(1354 229) scale(1.42)"/>
        <path d="M0 226h1440v64H0Z"/>
        <path d="M0 256h1440" stroke="#d4f54a" strokeDasharray="36 32" strokeWidth="2" opacity=".7"/>
        <g transform="translate(542 231)">
          <motion.g style={{ x: quiet ? 130 : travel }}><use href="#sk-bike" stroke="#f8f7f2" strokeWidth="2.3" /></motion.g>
        </g>
      </svg>
    </motion.div>
  );
}

import s from "./Hero.module.css";

// Spot illustration in ticket ink. Only the hand moves independently.
export default function Coffee() {
  return (
    <svg className={s.cup} viewBox="0 0 205 215" fill="#123c32" aria-hidden="true">
      <g transform="rotate(9 110 104)" stroke="#123c32" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="109" cy="195" rx="58" ry="5" stroke="none" opacity=".14"/>
        <path d="M90 138q-20 21-2 43m34-43q-8 21 15 32" fill="none" strokeWidth="8"/>
        <g strokeWidth="4" fill="#f8f7f2">
          <path d="M97 184c-2 5-10 12-33 13-18 1-19-6-15-12s14-9 23-10l5-7 17 1Z"/>
          <path d="M122 176c0-7 11-13 15-14l8 6q18 0 23 12 4 10-38 12Z"/>
          <path d="M50 189q18 4 43-9m34 4q21 0 39-6m-94 0 4 4m-12-2 3 3m80-12-3 4m10-2-2 4" strokeWidth="2.5" fill="none"/>
        </g>
        <path d="M67 90Q18 95 44 130M139 94q31 34 36-13" fill="none" strokeWidth="7"/>
        <g className={s.wave} fill="#f8f7f2" strokeWidth="3.8">
          <path d="M164 85c-1-10-21-15-12-23 5-4 10 4 12 3-2-13-6-21 0-22s7 9 9 16c3-20 5-25 11-22 6 3-2 22-2 25 6-8 10-10 14-6 4 5-7 21-14 27Z"/>
          <path d="M165 66q9 0 11 8" strokeWidth="2.3" fill="none"/>
          <path d="M161 84q8-6 22 0l-1 8q-11-4-20-1Z"/>
        </g>
        <path d="M134 49l6-28 25-15 5 8-21 13-5 28" strokeWidth="3.4" fill="#f8f7f2"/>
        <path d="M49 48h108l-17 95q-27 12-74 2Z" fill="#f8f7f2" strokeWidth="4"/>
        <path d="M58 76q46 8 92 0l-10 60q-37 8-72 1Z" strokeWidth="3"/>
        <path d="M56 56l13 5 14-2 16 9 10-5 10 4 24-10" fill="none" strokeWidth="3"/>
        <path d="M45 42q60-8 115 0v11q-48-3-115 0Z" strokeWidth="4" fill="#f8f7f2"/>
        <path d="M53 39q0-8 5-9 54-7 91 0 5 1 5 9" strokeWidth="3"/>
        <g fill="#d4f54a" stroke="none">
          <ellipse cx="88" cy="97" rx="5" ry="10"/><ellipse cx="111" cy="97" rx="5" ry="10"/>
        </g>
        <path d="M85 112q13 21 32-2m-35 4 5-5m28-1 5 4" fill="none" stroke="#d4f54a" strokeWidth="3"/>
        <path d="M37 123q-5 5 1 12l5-1c2 20 16 16 16 10 10 2 13-10 6-13q1-12-12-6l-7-7Z" fill="#f8f7f2" strokeWidth="4"/>
        <path d="M53 136l5 8m0-12 7 8" strokeWidth="2" fill="none"/>
        <path d="M23 38 8 33m23-4-9-14m18 7-2-13m147 90 10-2m-13 11 10 9" strokeWidth="4"/>
      </g>
    </svg>
  );
}

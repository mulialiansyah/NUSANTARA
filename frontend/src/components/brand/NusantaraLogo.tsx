function MarkPaths() {
  return (
    <>
      {/* Blok hijau tua kiri-atas + lengan */}
      <path
        d="M 4.5 0 L 17 0 C 21.5 0.2 25.6 5 28.2 14.2 L 16 15 C 14 16.8 11 18 11 20.6 L 11 29.5 L 0 29.5 L 0 4.5 C 0 2 2 0 4.5 0 Z"
        fill="#243A22"
      />
      {/* Kelopak lime kanan-atas */}
      <path
        d="M 36 0 L 45.6 0 C 48.9 0 51 2.2 51 5.4 L 51 7 C 51 11.2 48.5 14 45 14 L 30 14 L 30 6 C 30 2.6 32.6 0 36 0 Z"
        fill="#C9EC75"
      />
      {/* Kelopak lime kiri-bawah */}
      <path
        d="M 6 32 L 15 32 L 15 42.5 C 15 45.3 12.5 47 9 47 L 0 47 L 0 38 C 0 34.4 2.6 32 6 32 Z"
        fill="#C9EC75"
      />
      {/* Blok hijau tua kanan-bawah dengan lengkung daun */}
      <path
        d="M 35 18 L 47.2 18 C 49.8 18 51 19.8 51 22.5 L 51 43 C 51 45.5 49.3 47 47 47 L 30 47 C 25.5 46.3 23.3 42 21.3 39.2 C 19.8 37.2 18 35 18 34.2 C 18 33.4 22 32.6 25 31.8 C 29.5 30.6 33 28.6 33 25 L 33 20.4 C 33 18.9 33.8 18 35 18 Z"
        fill="#243A22"
      />
    </>
  );
}

/** Mark NUSANTARA saja (untuk rail/sidebar dashboard). */
export function NusantaraMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 52 48" role="img" aria-label="NUSANTARA" className={className}>
      <MarkPaths />
    </svg>
  );
}

/** Lockup logo + teks NUSANTARA (untuk navbar landing page). */
export function NusantaraLogo({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      viewBox="0 0 194 52"
      role="img"
      aria-label="NUSANTARA"
      className={compact ? "h-[34px] w-[127px] shrink-0" : "h-[52px] w-[194px] shrink-0"}
    >
      {/* Mark 56×52 (viewBox internal 52×48) */}
      <g transform="scale(1.0769 1.0833)">
        <MarkPaths />
      </g>
      {/* Wordmark: x=64, lebar 130, tinggi teks 32, hitam */}
      <text
        x="64"
        y="36"
        fontFamily="var(--font-inter), Inter, sans-serif"
        fontWeight="700"
        fontSize="25.2"
        letterSpacing="-0.2"
        fill="#000000"
        textLength="130"
        lengthAdjust="spacingAndGlyphs"
      >
        NUSANTARA
      </text>
    </svg>
  );
}

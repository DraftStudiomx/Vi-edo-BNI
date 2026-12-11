import { ImageResponse } from "next/og";

// Home-screen and share-sheet icon on iPhone (iOS ignores SVG icons): the cantera doorway.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#B04A2C" }}>
        <svg width={180} height={180} viewBox="0 0 64 64">
          <path d="M14 56V30a18 18 0 0 1 36 0v26" fill="#D1A58E" />
          <path d="M21 56V30.5a11 11 0 0 1 22 0V56" fill="#F7F1E3" />
          <path d="M21 45l11-7 11 7M21 52l11-7 11 7" fill="none" stroke="#3C4D22" strokeWidth="2.6" />
          <rect x="0" y="54" width="64" height="10" fill="#C8102E" />
        </svg>
      </div>
    ),
    size,
  );
}

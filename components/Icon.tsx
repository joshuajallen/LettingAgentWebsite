// A handful of 24px line icons, drawn to match the hairline borders. Decorative unless labelled.
const paths = {
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z",
  share: "M12 3v12M7 8l5-5 5 5M5 13v7h14v-7",
  chat: "M4 19.5 5.3 16A8 8 0 1 1 8 18.7L4 19.5Z M9 10.5h6M9 13.5h4",
  close: "M6 6l12 12M18 6 6 18",
  prev: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14",
  sliders: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1Z",
  mail: "M3 6h18v12H3zM3 6l9 7 9-7",
  photo: "M4 6h16v13H4zM4 15l4-4 5 5 2-2 5 5M15 10.5h.01",
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, size = 20, label }: { name: IconName; size?: number; label?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
      className="icon"
    >
      <path d={paths[name]} />
    </svg>
  );
}

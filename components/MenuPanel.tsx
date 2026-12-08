"use client";

// The menu is a native popover; links navigate client-side, so close it ourselves when one is tapped.
export function MenuPanel({ children }: { children: React.ReactNode }) {
  return (
    <div
      id="menu"
      popover="auto"
      className="menu"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a")) e.currentTarget.hidePopover();
      }}
    >
      {children}
    </div>
  );
}

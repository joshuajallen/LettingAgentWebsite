"use client";
// The isometric line figures from @lucasmarkes/hairline, coloured from the site's tokens (see .figure in globals.css).
import { Basket, Drawer, Elevator, Lockers, Plug, Vault } from "@lucasmarkes/hairline/react";

const figures = { Lockers, Vault, Drawer, Basket, Plug, Elevator } as const;

export function Figure({ name, label, className = "" }: { name: keyof typeof figures; label: string; className?: string }) {
  const F = figures[name];
  return (
    <div className={`figure ${className}`}>
      <F aria-label={label} intensity={0.55} theme="light" />
    </div>
  );
}

import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  children,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  subtitle?: ReactNode;
  children?: ReactNode;
  align?: "left" | "center";
}) {
  const centered = align === "center";
  return (
    <div className={centered ? "text-center" : ""}>
      <p className="text-xs font-medium uppercase tracking-widest text-muted">{eyebrow}</p>
      <h1 className="mt-3 font-serif text-4xl tracking-tight text-charcoal md:text-5xl">{title}</h1>
      {subtitle ? <div className="mt-4 text-sm text-muted">{subtitle}</div> : null}
      {children}
    </div>
  );
}

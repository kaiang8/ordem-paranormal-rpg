import { useId } from "react";
/** Símbolo do Eclipse: um disco escuro com a coroa de luz atrás. */
export function EclipseMark({
  size = 24,
  className,
  title,
}: {
  size?: number;
  strokeWidth?: number;
  className?: string;
  title?: string;
}) {
  const id = useId();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className ? `eclipse-mark ${className}` : "eclipse-mark"}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        <radialGradient id={`${id}-corona`} cx="50%" cy="50%" r="50%">
          <stop offset="50%" stopColor="var(--primary)" stopOpacity="0" />
          <stop offset="68%" stopColor="var(--primary)" stopOpacity="0.95" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="24" fill={`url(#${id}-corona)`} />
      <circle
        cx="24"
        cy="24"
        r="13.2"
        fill="var(--background)"
        stroke="oklch(0.88 0.08 80)"
        strokeWidth="1"
      />
    </svg>
  );
}

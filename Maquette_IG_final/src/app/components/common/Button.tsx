import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";
type Size = "md" | "lg";

interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconTrailing?: ReactNode;
  fullWidth?: boolean;
}

const SIZE_STYLES: Record<Size, { padding: string; fontSize: string }> = {
  md: { padding: "9px 18px", fontSize: "0.8125rem" },
  lg: { padding: "13px 26px", fontSize: "0.9375rem" },
};

const VARIANT_STYLES: Record<Variant, { background: string; color: string; border: string; shadow: string; hoverShadow: string }> = {
  primary: {
    background: "linear-gradient(135deg, #e67e22 0%, #d35400 100%)",
    color: "white",
    border: "none",
    shadow: "0 3px 10px rgba(230, 126, 34,0.32)",
    hoverShadow: "0 6px 18px rgba(230, 126, 34,0.4)",
  },
  secondary: {
    background: "white",
    color: "#475569",
    border: "1.5px solid #d8dce1",
    shadow: "0 1px 2px rgba(15,23,42,0.03)",
    hoverShadow: "0 2px 8px rgba(15,23,42,0.07)",
  },
  ghost: {
    background: "transparent",
    color: "#64748b",
    border: "1.5px solid #e2e8f0",
    shadow: "none",
    hoverShadow: "none",
  },
  danger: {
    background: "linear-gradient(135deg, #e05d4c 0%, #c4463a 100%)",
    color: "white",
    border: "none",
    shadow: "0 3px 10px rgba(196,70,58,0.28)",
    hoverShadow: "0 6px 18px rgba(196,70,58,0.36)",
  },
  success: {
    background: "linear-gradient(135deg, #2fa968 0%, #1f7a4d 100%)",
    color: "white",
    border: "none",
    shadow: "0 3px 10px rgba(31,122,77,0.3)",
    hoverShadow: "0 6px 18px rgba(31,122,77,0.38)",
  },
};

/** Bouton d'action partagé — même forme, même comportement (hover/disabled) sur tout le cycle de mission. */
export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconTrailing,
  fullWidth,
  disabled,
  children,
  style,
  onMouseEnter,
  onMouseLeave,
  ...rest
}: ButtonProps & { style?: React.CSSProperties }) {
  const v = VARIANT_STYLES[variant];
  const s = SIZE_STYLES[size];

  return (
    <button
      disabled={disabled}
      className="inline-flex items-center justify-center gap-2 rounded-xl"
      style={{
        padding: s.padding,
        fontSize: s.fontSize,
        fontWeight: 600,
        background: disabled ? "#e9ecef" : v.background,
        color: disabled ? "#a6adb5" : v.color,
        border: disabled ? "1.5px solid #e9ecef" : v.border,
        boxShadow: disabled ? "none" : v.shadow,
        cursor: disabled ? "not-allowed" : "pointer",
        width: fullWidth ? "100%" : undefined,
        transition: "transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease, border-color 0.15s ease",
        transform: "translateY(0)",
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = "translateY(-1px)";
          e.currentTarget.style.boxShadow = v.hoverShadow;
          if (variant === "secondary") e.currentTarget.style.borderColor = "#c3cad3";
          if (variant === "ghost") { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#d8dce1"; }
        }
        onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = v.shadow;
          if (variant === "secondary") e.currentTarget.style.borderColor = "#d8dce1";
          if (variant === "ghost") { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "#e2e8f0"; }
        }
        onMouseLeave?.(e);
      }}
      onMouseDown={(e) => { if (!disabled) e.currentTarget.style.transform = "translateY(0) scale(0.98)"; }}
      onMouseUp={(e) => { if (!disabled) e.currentTarget.style.transform = "translateY(-1px) scale(1)"; }}
      {...rest}
    >
      {icon}
      {children}
      {iconTrailing}
    </button>
  );
}

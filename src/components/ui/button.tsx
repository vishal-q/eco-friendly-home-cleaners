import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "text"
  | "danger"
  | "inverse";

export type ButtonSize = "sm" | "md" | "lg" | "icon";

const base =
  "inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap " +
  "transition-[background-color,border-color,color,box-shadow,transform] duration-[var(--duration-fast)] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-600 " +
  "disabled:pointer-events-none disabled:opacity-45";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-forest-900 text-sand-50 hover:bg-forest-800 active:bg-forest-950 shadow-soft",
  secondary:
    "bg-sand-100 text-ink-900 border border-sand-200 hover:bg-sand-200",
  outline:
    "border border-forest-800/25 text-forest-900 hover:border-forest-800/60 hover:bg-forest-50",
  text: "text-forest-900 underline decoration-forest-300 decoration-1 underline-offset-4 hover:decoration-forest-800 px-0",
  danger: "bg-danger-600 text-white hover:bg-danger-700",
  inverse:
    "bg-sand-50 text-forest-950 hover:bg-white shadow-soft",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 rounded-md px-3.5 text-sm",
  md: "h-11 rounded-lg px-5 text-[0.95rem]",
  lg: "h-13 rounded-lg px-7 text-base",
  icon: "h-10 w-10 rounded-full p-0",
};

export function buttonStyles(options?: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}) {
  const { variant = "primary", size = "md", className } = options ?? {};
  return cn(
    base,
    variant === "text" ? "h-auto" : sizes[size],
    variants[variant],
    className,
  );
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  loadingText,
  leftIcon,
  rightIcon,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        leftIcon
      )}
      {loading && loadingText ? loadingText : children}
      {!loading && rightIcon}
    </button>
  );
}

/** Icon-only button. Always pass an accessible label. */
export function IconButton({
  label,
  variant = "outline",
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  variant?: ButtonVariant;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={buttonStyles({ variant, size: "icon", className })}
      {...rest}
    >
      {children}
    </button>
  );
}

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonBaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}

export type ButtonProps = ButtonBaseProps &
  (
    | (React.ButtonHTMLAttributes<HTMLButtonElement> & {
        href?: undefined;
        type?: "button" | "submit" | "reset";
      })
    | (React.AnchorHTMLAttributes<HTMLAnchorElement> & {
        href: string;
        type?: never;
      })
  );

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[#A70401] text-white border border-[#A70401] hover:bg-[#161413] hover:border-[#161413] active:bg-[#0B0A09] dark:hover:bg-[#F5F3EF] dark:hover:text-[#131211] dark:hover:border-[#F5F3EF]",
  secondary:
    "bg-[#161413] text-[#F7F5F2] border border-[#161413] hover:bg-[#A70401] hover:border-[#A70401] hover:text-white active:bg-[#850301] dark:bg-[#F5F3EF] dark:text-[#131211] dark:border-[#F5F3EF] dark:hover:bg-[#F43125] dark:hover:text-white dark:hover:border-[#F43125]",
  outline:
    "bg-transparent text-charcoal border border-charcoal/80 hover:bg-[#161413] hover:text-white hover:border-[#161413] dark:text-[#F5F3EF] dark:border-[#2F2D27] dark:hover:bg-[#F43125] dark:hover:border-[#F43125] dark:hover:text-white",
  ghost:
    "bg-transparent text-charcoal border border-transparent hover:border-border hover:bg-charcoal/[0.04] dark:text-[#F5F3EF] dark:hover:bg-white/[0.06]",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-[11px] tracking-[0.16em] sm:tracking-[0.18em]",
  md: "px-5 sm:px-6 py-3 text-[11px] sm:text-xs tracking-[0.16em] sm:tracking-[0.2em]",
  lg: "px-5 sm:px-8 py-3.5 sm:py-4 text-[11px] sm:text-xs tracking-[0.14em] sm:tracking-[0.2em]",
};

export const Button = React.forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  ButtonProps
>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      disabled = false,
      leftIcon,
      rightIcon,
      className,
      children,
      href,
      type = "button",
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || loading;

    const baseStyles = cn(
      "relative inline-flex items-center justify-center max-w-full font-normal uppercase font-mono",
      "rounded-none shadow-none text-center cursor-pointer select-none",
      "transition-colors duration-200 ease-out focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#A70401] focus-visible:ring-offset-2",
      variantStyles[variant],
      sizeStyles[size],
      isDisabled &&
        "opacity-50 cursor-not-allowed pointer-events-none hover:bg-transparent hover:text-inherit",
      className
    );

    const spinner = (
      <svg
        className="animate-spin -ml-1 mr-2 h-4 w-4 shrink-0 text-current"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="3"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    );

    const content = (
      <>
        {loading && spinner}
        {!loading && leftIcon && (
          <span className="mr-2 inline-flex items-center shrink-0" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <span className="truncate">{children}</span>
        {!loading && rightIcon && (
          <span className="ml-2 inline-flex items-center shrink-0" aria-hidden="true">
            {rightIcon}
          </span>
        )}
      </>
    );

    if (href !== undefined) {
      if (isDisabled) {
        return (
          <a
            ref={ref as React.Ref<HTMLAnchorElement>}
            role="link"
            aria-disabled="true"
            tabIndex={-1}
            className={baseStyles}
            {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
          >
            {content}
          </a>
        );
      }

      return (
        <Link
          href={href}
          ref={ref as React.Ref<HTMLAnchorElement>}
          className={baseStyles}
          {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {content}
        </Link>
      );
    }

    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type={type}
        disabled={isDisabled}
        aria-busy={loading}
        className={baseStyles}
        {...(props as React.ButtonHTMLAttributes<HTMLButtonElement>)}
      >
        {content}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;

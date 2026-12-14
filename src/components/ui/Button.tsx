import React, { forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center font-medium rounded-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-primary text-white hover:bg-brand-secondary focus-visible:ring-brand-primary shadow-subtle",
        secondary:
          "bg-white text-brand-primary border border-brand-border hover:bg-brand-light hover:border-brand-secondary/40 focus-visible:ring-brand-secondary shadow-subtle",
        outline:
          "bg-transparent text-brand-primary border-2 border-brand-primary hover:bg-brand-primary hover:text-white focus-visible:ring-brand-primary",
        accent:
          "bg-brand-accent text-[#141D54] font-semibold hover:bg-[#7AB82E] focus-visible:ring-brand-accent shadow-gold",
        danger:
          "bg-brand-error text-white hover:bg-red-700 focus-visible:ring-brand-error shadow-subtle",
        ghost:
          "bg-transparent text-brand-muted hover:text-brand-dark hover:bg-brand-light/60",
        link:
          "text-brand-primary underline-offset-4 hover:underline p-0 h-auto font-normal",
      },
      size: {
        sm: "h-9 px-3.5 text-xs rounded-md",
        md: "h-11 px-5 text-sm rounded-md",
        lg: "h-13 px-7 text-base rounded-lg",
        icon: "h-10 w-10 p-0 rounded-md",
      },
      fullWidth: {
        true: "w-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      fullWidth: false,
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, fullWidth, className }))}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin text-current" />
        )}
        {!isLoading && leftIcon && (
          <span className="mr-2 inline-flex items-center">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && (
          <span className="ml-2 inline-flex items-center">{rightIcon}</span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

// Convenient named exports requested in the global design system
export const PrimaryButton = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => (
  <Button ref={ref} variant="primary" {...props} />
));
PrimaryButton.displayName = "PrimaryButton";

export const SecondaryButton = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => (
  <Button ref={ref} variant="secondary" {...props} />
));
SecondaryButton.displayName = "SecondaryButton";

export const OutlineButton = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => (
  <Button ref={ref} variant="outline" {...props} />
));
OutlineButton.displayName = "OutlineButton";

export const AccentButton = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => (
  <Button ref={ref} variant="accent" {...props} />
));
AccentButton.displayName = "AccentButton";

export const DangerButton = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => (
  <Button ref={ref} variant="danger" {...props} />
));
DangerButton.displayName = "DangerButton";


import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default: "bg-brand-light text-brand-dark border border-brand-border",
        primary: "bg-brand-primary/10 text-brand-primary border border-brand-primary/20",
        secondary: "bg-brand-secondary/10 text-brand-secondary border border-brand-secondary/20",
        accent: "bg-brand-accent/15 text-[#3B6B0D] border border-brand-accent/35",
        success: "bg-emerald-50 text-emerald-700 border border-emerald-200",
        warning: "bg-amber-50 text-amber-700 border border-amber-200",
        danger: "bg-rose-50 text-rose-700 border border-rose-200",
        outline: "bg-transparent text-brand-muted border border-brand-border",
      },
      size: {
        sm: "px-2 py-0.5 text-[10px]",
        md: "px-2.5 py-1 text-xs",
        lg: "px-3 py-1.5 text-sm",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant,
  size,
  dot = false,
  children,
  ...props
}) => {
  return (
    <span className={cn(badgeVariants({ variant, size, className }))} {...props}>
      {dot && (
        <span
          className={cn(
            "mr-1.5 h-1.5 w-1.5 rounded-full shrink-0",
            variant === "primary" && "bg-brand-primary",
            variant === "secondary" && "bg-brand-secondary",
            variant === "accent" && "bg-brand-accent",
            variant === "success" && "bg-emerald-500",
            variant === "warning" && "bg-amber-500",
            variant === "danger" && "bg-rose-500",
            variant === "outline" && "bg-brand-muted",
            variant === "default" && "bg-brand-dark"
          )}
        />
      )}
      {children}
    </span>
  );
};

export type EnquiryStatusType =
  | "New"
  | "Contacted"
  | "Quotation Sent"
  | "Under Discussion"
  | "Converted"
  | "Closed";

export const EnquiryStatusBadge: React.FC<{ status: EnquiryStatusType | string }> = ({
  status,
}) => {
  switch (status) {
    case "New":
      return (
        <Badge variant="primary" dot>
          New
        </Badge>
      );
    case "Contacted":
      return (
        <Badge variant="secondary" dot>
          Contacted
        </Badge>
      );
    case "Quotation Sent":
      return (
        <Badge variant="accent" dot>
          Quotation Sent
        </Badge>
      );
    case "Under Discussion":
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
          <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-indigo-500" />
          Under Discussion
        </span>
      );
    case "Converted":
      return (
        <Badge variant="success" dot>
          Converted
        </Badge>
      );
    case "Closed":
    default:
      return (
        <Badge variant="outline" dot>
          {status || "Closed"}
        </Badge>
      );
  }
};


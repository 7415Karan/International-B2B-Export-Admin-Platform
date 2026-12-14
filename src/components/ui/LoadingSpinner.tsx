import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = "md",
  className,
  label = "Loading...",
}) => {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-8 w-8",
    lg: "h-12 w-12",
  };

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-6 text-brand-secondary",
        className
      )}
      role="status"
    >
      <Loader2 className={cn("animate-spin text-brand-primary", sizeClasses[size])} />
      {label && (
        <span className="mt-2 text-xs font-medium text-brand-muted tracking-wide">
          {label}
        </span>
      )}
      <span className="sr-only">Loading</span>
    </div>
  );
};


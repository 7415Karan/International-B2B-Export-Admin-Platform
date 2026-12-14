import React from "react";
import { FolderOpen } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
}) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center p-8 sm:p-12 border-2 border-dashed border-brand-border rounded-xl bg-white/60",
        className
      )}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-light text-brand-primary mb-4">
        {icon || <FolderOpen className="h-7 w-7 text-brand-primary" />}
      </div>
      <h3 className="text-lg font-bold text-brand-dark mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-brand-muted max-w-sm mb-6 leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};


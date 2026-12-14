import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";

interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({
  title = "Something went wrong",
  message,
  onRetry,
  className,
}) => {
  return (
    <div
      className={cn(
        "rounded-lg border border-brand-error/30 bg-red-50/70 p-4 text-left flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
        className
      )}
      role="alert"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-brand-error shrink-0 mt-0.5" />
        <div>
          <h4 className="text-sm font-semibold text-brand-error">{title}</h4>
          <p className="text-xs text-red-700/90 mt-0.5 leading-relaxed">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          className="border-red-200 text-red-700 hover:bg-red-100 shrink-0"
        >
          Try Again
        </Button>
      )}
    </div>
  );
};


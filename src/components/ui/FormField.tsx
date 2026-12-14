import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Search, X } from "lucide-react";

// FormField Wrapper
export interface FormFieldProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  id?: string;
  children: React.ReactNode;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  hint,
  required,
  id,
  children,
  className,
}) => {
  return (
    <div className={cn("flex flex-col space-y-1.5 text-left w-full", className)}>
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-semibold uppercase tracking-wider text-brand-dark flex items-center justify-between"
        >
          <span>
            {label}
            {required && <span className="text-brand-error ml-1">*</span>}
          </span>
          {!required && (
            <span className="text-[11px] font-normal text-brand-muted capitalize">
              (Optional)
            </span>
          )}
        </label>
      )}

      <div>{children}</div>

      {error ? (
        <p className="text-xs text-brand-error font-medium mt-1">{error}</p>
      ) : hint ? (
        <p className="text-xs text-brand-muted mt-1">{hint}</p>
      ) : null}
    </div>
  );
};

// Input Component
export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", error, leftIcon, rightIcon, ...props }, ref) => {
    return (
      <div className="relative flex items-center w-full">
        {leftIcon && (
          <div className="absolute left-3 text-brand-muted pointer-events-none flex items-center">
            {leftIcon}
          </div>
        )}
        <input
          type={type}
          ref={ref}
          className={cn(
            "w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-brand-dark placeholder-brand-muted/50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed disabled:bg-brand-light/50",
            error
              ? "border-brand-error focus:border-brand-error focus:ring-brand-error/20"
              : "border-brand-border focus:border-brand-secondary focus:ring-brand-secondary/20",
            leftIcon && "pl-10",
            rightIcon && "pr-10",
            className
          )}
          {...props}
        />
        {rightIcon && (
          <div className="absolute right-3 text-brand-muted pointer-events-none flex items-center">
            {rightIcon}
          </div>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

// Textarea Component
export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, rows = 4, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        rows={rows}
        className={cn(
          "w-full rounded-md border bg-white p-3 text-sm text-brand-dark placeholder-brand-muted/50 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed disabled:bg-brand-light/50 resize-y",
          error
            ? "border-brand-error focus:border-brand-error focus:ring-brand-error/20"
            : "border-brand-border focus:border-brand-secondary focus:ring-brand-secondary/20",
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

// Select Component
export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
  options?: Array<{ label: string; value: string }>;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, options, children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn(
          "w-full rounded-md border bg-white px-3.5 py-2.5 text-sm text-brand-dark transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:cursor-not-allowed disabled:bg-brand-light/50 cursor-pointer",
          error
            ? "border-brand-error focus:border-brand-error focus:ring-brand-error/20"
            : "border-brand-border focus:border-brand-secondary focus:ring-brand-secondary/20",
          className
        )}
        {...props}
      >
        {options
          ? options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))
          : children}
      </select>
    );
  }
);
Select.displayName = "Select";

// SearchInput Component
export interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  onClear,
  placeholder = "Search...",
  className,
  ...props
}) => {
  return (
    <div className={cn("relative flex items-center w-full", className)}>
      <Search className="absolute left-3.5 h-4 w-4 text-brand-muted pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-md border border-brand-border bg-white pl-10 pr-9 py-2 text-sm text-brand-dark placeholder-brand-muted/60 transition-colors focus:border-brand-secondary focus:outline-none focus:ring-2 focus:ring-brand-secondary/20"
        {...props}
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange("");
            onClear?.();
          }}
          className="absolute right-3 p-0.5 rounded text-brand-muted hover:text-brand-dark focus:outline-none"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
};


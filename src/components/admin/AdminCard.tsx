import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AdminKPICardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon?: React.ReactNode;
  subtitle?: string;
  className?: string;
}

export const AdminKPICard: React.FC<AdminKPICardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  icon,
  subtitle,
  className,
}) => {
  return (
    <div
      className={cn(
        "rounded-xl border border-brand-border bg-white p-5 shadow-subtle hover:border-brand-accent/40 transition-all",
        className
      )}
    >
      <div className="flex items-center justify-between text-left">
        <span className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
          {title}
        </span>
        {icon && (
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-light text-brand-primary">
            {icon}
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2 text-left">
        <span className="text-2xl sm:text-3xl font-extrabold text-brand-dark tracking-tight">
          {value}
        </span>
        {change && (
          <span
            className={cn(
              "inline-flex items-center text-xs font-semibold",
              isPositive ? "text-emerald-700" : "text-rose-600"
            )}
          >
            {isPositive ? (
              <ArrowUpRight className="h-3 w-3 mr-0.5" />
            ) : (
              <ArrowDownRight className="h-3 w-3 mr-0.5" />
            )}
            {change}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1.5 text-xs text-brand-muted text-left">{subtitle}</p>
      )}
    </div>
  );
};

export const AdminCard: React.FC<{
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, description, action, children, className }) => {
  return (
    <div
      className={cn(
        "rounded-xl border border-brand-border bg-white shadow-subtle overflow-hidden text-left",
        className
      )}
    >
      {(title || action) && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-brand-border/80 px-6 py-4 bg-brand-bg/40">
          <div>
            {title && (
              <h3 className="text-sm font-bold text-brand-dark uppercase tracking-wider">
                {title}
              </h3>
            )}
            {description && (
              <p className="text-xs text-brand-muted mt-0.5">{description}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="p-6">{children}</div>
    </div>
  );
};


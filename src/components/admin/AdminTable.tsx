import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { LoadingSpinner } from "../ui/LoadingSpinner";
import { EmptyState } from "../ui/EmptyState";
import { Button } from "../ui/Button";

export interface Column<T> {
  header: string;
  accessorKey?: keyof T;
  cell?: (item: T) => React.ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
}

export interface AdminTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  currentPage?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  className?: string;
}

export function AdminTable<T extends { id?: string | number }>({
  columns,
  data,
  isLoading = false,
  emptyTitle = "No records found",
  emptyDescription = "There are no data rows matching your criteria.",
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  className,
}: AdminTableProps<T>) {
  if (isLoading) {
    return (
      <div className="py-12 bg-white rounded-xl border border-brand-border">
        <LoadingSpinner label="Fetching records..." />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-brand-border p-4">
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col bg-white rounded-xl border border-brand-border shadow-subtle overflow-hidden w-full",
        className
      )}
    >
      {/* Controlled Scroll Container */}
      <div className="w-full overflow-x-auto table-scrollbar">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-brand-border bg-brand-light/40">
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className={cn(
                    "px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-brand-dark/75",
                    col.align === "center" && "text-center",
                    col.align === "right" && "text-right",
                    col.className
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border/60 text-xs">
            {data.map((item, rowIndex) => (
              <tr
                key={item.id ?? rowIndex}
                className="hover:bg-brand-bg/60 transition-colors"
              >
                {columns.map((col, colIndex) => {
                  return (
                    <td
                      key={colIndex}
                      className={cn(
                        "px-4 py-3.5 text-brand-dark align-middle",
                        col.align === "center" && "text-center",
                        col.align === "right" && "text-right",
                        col.className
                      )}
                    >
                      {col.cell
                        ? col.cell(item)
                        : col.accessorKey
                        ? (item[col.accessorKey] as React.ReactNode)
                        : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-brand-border bg-brand-bg/30 text-xs text-brand-muted">
          <span>
            Page <span className="font-bold text-brand-dark">{currentPage}</span> of{" "}
            <span className="font-bold text-brand-dark">{totalPages}</span>
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => onPageChange?.(currentPage - 1)}
              leftIcon={<ChevronLeft className="h-3 w-3" />}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange?.(currentPage + 1)}
              rightIcon={<ChevronRight className="h-3 w-3" />}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}


import React from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center" | "right";
  theme?: "dark" | "light";
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  description,
  align = "center",
  theme = "light",
  className,
}) => {
  const isCenter = align === "center";
  const isRight = align === "right";
  const isDarkBg = theme === "dark";

  return (
    <div
      className={cn(
        "mb-12 md:mb-16",
        isCenter && "text-center mx-auto max-w-3xl",
        isRight && "text-right ml-auto max-w-3xl",
        !isCenter && !isRight && "text-left max-w-3xl",
        className
      )}
    >
      {eyebrow && (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-brand-light text-brand-secondary border border-brand-border mb-3.5">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-accent animate-pulse" />
          {eyebrow}
        </span>
      )}

      <h2
        className={cn(
          "font-bold tracking-tight text-2xl sm:text-3xl lg:text-4xl leading-tight mb-4",
          isDarkBg ? "text-white" : "text-brand-dark"
        )}
      >
        {title}
      </h2>

      {description && (
        <p
          className={cn(
            "text-base sm:text-lg leading-relaxed",
            isDarkBg ? "text-brand-light/80" : "text-brand-muted"
          )}
        >
          {description}
        </p>
      )}

      <div
        className={cn(
          "mt-4 flex items-center gap-2",
          isCenter && "justify-center",
          isRight && "justify-end"
        )}
      >
        <span className="h-1 w-10 bg-brand-primary rounded-full" />
        <span className="h-1 w-3 bg-brand-accent rounded-full" />
      </div>
    </div>
  );
};


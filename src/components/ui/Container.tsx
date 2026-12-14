import React from "react";
import { cn } from "@/lib/utils";

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  size?: "default" | "sm" | "narrow" | "full";
}

export const MainContainer: React.FC<ContainerProps> = ({
  children,
  className,
  size = "default",
  ...props
}) => {
  return (
    <div
      className={cn(
        "w-full mx-auto px-4 sm:px-6 lg:px-8",
        size === "default" && "max-w-7xl",
        size === "narrow" && "max-w-4xl",
        size === "sm" && "max-w-3xl",
        size === "full" && "max-w-full px-4 sm:px-6",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const Container = MainContainer;


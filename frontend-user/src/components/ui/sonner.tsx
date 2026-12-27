"use client";

import { useTheme } from "next-themes";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react";

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group font-sans!"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--primary-soft)",
          "--normal-text": "var(--secondary-foreground)",
          "--normal-border": "color-mix(in oklab, var(--primary) 35%, transparent)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast shadow-brand! [&:not([data-type])_[data-description]]:text-muted-foreground!",
          actionButton:
            "h-8! rounded-full! bg-primary! px-4! text-sm! font-semibold! text-primary-foreground! transition-colors! hover:bg-primary-dark!",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
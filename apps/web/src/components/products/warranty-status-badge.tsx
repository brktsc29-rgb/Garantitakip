import { CheckCircle2, AlertTriangle, XCircle, HelpCircle, Infinity as InfinityIcon, Archive } from "lucide-react";
import { WARRANTY_STATUS_PRESENTATION } from "@garantitakip/ui";
import type { ProductStatus } from "@garantitakip/types";
import { cn } from "@/lib/cn";

const ICONS = {
  "check-circle": CheckCircle2,
  "alert-triangle": AlertTriangle,
  "x-circle": XCircle,
  "help-circle": HelpCircle,
  infinity: InfinityIcon,
  archive: Archive,
} as const;

const COLOR_CLASSES = {
  success: "bg-success/10 text-success border-success/30",
  warning: "bg-warning/10 text-warning border-warning/30",
  danger: "bg-danger/10 text-danger border-danger/30",
  neutral: "bg-muted text-muted-foreground border-border",
  info: "bg-primary/10 text-primary border-primary/30",
} as const;

/** Garanti durumunu yalnızca renkle değil, ikon + Türkçe metinle de gösterir (erişilebilirlik). */
export function WarrantyStatusBadge({ status, className }: { status: ProductStatus; className?: string }) {
  const presentation = WARRANTY_STATUS_PRESENTATION[status];
  const Icon = ICONS[presentation.iconName];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        COLOR_CLASSES[presentation.colorToken],
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {presentation.label}
    </span>
  );
}

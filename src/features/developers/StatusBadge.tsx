import { cn } from "@/utils/cn";
import { PROJECT_STATUS_LABELS, type ProjectStatus } from "./types";

const TONES: Record<ProjectStatus, string> = {
  completed: "border-success/35 bg-success/[0.1] text-success",
  "under-construction": "border-gold-500/45 bg-gold-500/[0.1] text-gold-300",
  "pre-sale": "border-info/40 bg-info/[0.1] text-info",
};

/** نشان وضعیت پروژه با رنگ اختصاصی هر وضعیت. */
export function StatusBadge({
  status,
  size = "md",
  className,
}: {
  status: ProjectStatus;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold",
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]",
        TONES[status],
        className,
      )}
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}

import { Ban, CheckCircle2, CircleAlert, Copy, type LucideIcon } from "lucide-react";
import { Chip } from "@/components/ui";

/**
 * Shared triage-outcome styling — used by both server pages and the client
 * workbench. Labels/colors: valid=green, duplicate=amber, out-of-scope=red,
 * needs-revision=muted.
 */
export const STATUS_META: Record<string, { label: string; chip: string; card: string; icon: LucideIcon }> = {
  "triaged-valid": {
    label: "triaged valid",
    chip: "text-ok border-ok/40",
    card: "border-ok/40 bg-ok/5",
    icon: CheckCircle2,
  },
  duplicate: {
    label: "duplicate",
    chip: "text-warn border-warn/40",
    card: "border-warn/40 bg-warn/5",
    icon: Copy,
  },
  "out-of-scope": {
    label: "out of scope",
    chip: "text-accent border-accent/40",
    card: "border-accent/40 bg-accentsoft",
    icon: Ban,
  },
  "needs-revision": {
    label: "needs revision",
    chip: "text-muted",
    card: "border-edge bg-surface2",
    icon: CircleAlert,
  },
};

export function StatusChip({ status }: { status: string }) {
  const meta = STATUS_META[status] ?? STATUS_META["needs-revision"];
  return (
    <Chip className={`${meta.chip} font-semibold`}>
      <meta.icon size={11} />
      {meta.label}
    </Chip>
  );
}

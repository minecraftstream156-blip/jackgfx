export const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  planning: "Planning",
  in_progress: "In Progress",
  review: "Review",
  completed: "Completed",
};

export const STATUS_STYLE: Record<string, string> = {
  pending: "bg-muted text-muted-foreground",
  planning: "bg-accent text-accent-foreground",
  in_progress: "bg-primary/15 text-primary",
  review: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  completed: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
};

export const INVOICE_STYLE: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  sent: "bg-primary/15 text-primary",
  paid: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  overdue: "bg-destructive/15 text-destructive",
};

export function formatMoney(cents: number | null | undefined, currency = "USD") {
  if (cents == null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}
"use client";

const STATUS_CONFIG = {
  PENDING: { label: "Pending", bg: "var(--ss-warning-tint)", color: "var(--ss-warning-ink)" },
  ACCEPTED: { label: "Accepted", bg: "color-mix(in srgb, var(--ss-primary) 8%, transparent)", color: "var(--ss-primary)" },
  PREPARING: { label: "Preparing", bg: "var(--ss-accent-tint)", color: "var(--ss-accent-dark)" },
  SERVED: { label: "Served", bg: "var(--ss-success-tint)", color: "var(--ss-success-ink)" },
  CANCELLED: { label: "Cancelled", bg: "var(--ss-danger-tint)", color: "var(--ss-danger-ink)" },
};

export default function OrderStatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;

  return (
    <span
      className="inline-flex items-center ss-caption font-bold px-2.5 py-1 rounded-full whitespace-nowrap"
      style={{ background: config.bg, color: config.color }}
    >
      {config.label}
    </span>
  );
}

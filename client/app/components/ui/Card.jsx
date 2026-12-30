"use client";

const PADDING_CLASSES = {
  sm: "p-4 sm:p-5",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

/** Design-system card surface — shared border, radius and elevation. */
export default function Card({
  as: Tag = "div",
  padding = "md",
  hover = false,
  className = "",
  style = {},
  children,
  ...props
}) {
  return (
    <Tag
      className={`${hover ? "ss-card-hover" : ""} ${PADDING_CLASSES[padding] ?? PADDING_CLASSES.md} ${className}`}
      style={{
        background: "var(--ss-surface)",
        border: "1px solid var(--ss-border)",
        borderRadius: "var(--ss-radius-card)",
        boxShadow: "var(--ss-shadow-sm)",
        ...style,
      }}
      {...props}
    >
      {children}
    </Tag>
  );
}

"use client";

import Link from "next/link";

const VARIANTS = new Set(["primary", "secondary", "outline", "secondary-light", "ghost", "dark", "success", "danger", "danger-outline"]);
const SIZE_CLASSES = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-6 py-3 text-base",
};

export default function Button({
  href,
  variant = "primary",
  size = "md",
  icon: Icon,
  iconPosition = "left",
  fullWidthOnMobile = false,
  className = "",
  style,
  children,
  ...props
}) {
  const appearance = VARIANTS.has(variant) ? variant : "primary";
  const Tag = href ? Link : "button";
  const tagProps = href ? { href } : { type: props.type ?? "button" };

  return (
    <Tag
      {...tagProps}
      {...props}
      data-variant={appearance}
      className={`ss-btn ${SIZE_CLASSES[size] ?? SIZE_CLASSES.md} ${fullWidthOnMobile ? "w-full sm:w-auto" : ""} ${className}`}
      style={style}
    >
      {Icon && iconPosition === "left" && <Icon size={18} strokeWidth={2.25} aria-hidden="true" />}
      {children}
      {Icon && iconPosition === "right" && <Icon size={18} strokeWidth={2.25} aria-hidden="true" />}
    </Tag>
  );
}

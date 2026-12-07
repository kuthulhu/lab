import type { HTMLAttributes, ReactNode } from "react";
import styles from "./Badge.module.css";

export type BadgeVariant = "primary" | "secondary";
export type BadgeColor =
  | "default"
  | "tinted"
  | "destructive"
  | "outline"
  | "accent"
  | "success"
  | "warning"
  | "info";
export type BadgeSize = "default" | "large";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  color?: BadgeColor;
  size?: BadgeSize;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

const SECONDARY_COLORS = new Set<BadgeColor>(["accent", "success", "warning", "info"]);

export function Badge({
  variant,
  color = "default",
  size = "default",
  leadingIcon,
  trailingIcon,
  className,
  children,
  ...rest
}: BadgeProps) {
  const resolvedVariant: BadgeVariant =
    variant ?? (SECONDARY_COLORS.has(color) ? "secondary" : "primary");

  const classes = [
    styles.badge,
    size === "large" ? styles.sizeLarge : styles.sizeDefault,
    styles[resolvedVariant],
    styles[color],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes} {...rest}>
      {leadingIcon}
      <span className={styles.label}>{children}</span>
      {trailingIcon}
    </span>
  );
}

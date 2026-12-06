import type { ReactNode } from "react";
import { Icon } from "./Icon";
import styles from "./ListItem.module.css";

export type ListItemVariant = "row" | "card";

export interface ListItemProps {
  variant?: ListItemVariant;
  title: string;
  description?: string;
  info?: string;
  badge?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  expandable?: boolean;
  open?: boolean;
  active?: boolean;
  muted?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  "aria-current"?: "page" | "step" | "location" | "date" | "time" | "true" | "false";
  className?: string;
}

export function ListItem({
  variant = "row",
  title,
  description,
  info,
  badge,
  leading,
  trailing,
  expandable = false,
  open = false,
  active = false,
  muted = false,
  disabled = false,
  onClick,
  "aria-current": ariaCurrent,
  className,
}: ListItemProps) {
  const isCard = variant === "card";
  const isActive = active && !disabled;

  const content = isCard ? (
    <>
      {leading && <span className={styles.cardLead}>{leading}</span>}
      <span className={styles.cardCopy}>
        <span className={styles.cardTitle}>{title}</span>
        {description && <span className={styles.cardDescription}>{description}</span>}
      </span>
      {info && <span className={styles.cardInfo}>{info}</span>}
      {isActive && (
        <span className={styles.activeIndicator} aria-hidden="true">
          <span className={styles.activeDot} />
        </span>
      )}
    </>
  ) : (
    <>
      {(expandable || leading) && (
        <span className={styles.lead}>
          {expandable && (
            <Icon name={open ? "caret-down" : "caret-right"} size={16} className={styles.expandIcon} />
          )}
          {leading}
        </span>
      )}
      <span className={styles.copy}>
        <span className={styles.title}>{title}</span>
        {description && <span className={styles.description}>{description}</span>}
      </span>
      {info && <span className={styles.info}>{info}</span>}
      {badge}
      {trailing && <span className={styles.trail}>{trailing}</span>}
    </>
  );

  const classes = [
    isCard ? styles.card : styles.item,
    onClick && !disabled && styles.interactive,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (onClick) {
    return (
      <button
        type="button"
        className={classes}
        disabled={disabled}
        data-active={isActive || undefined}
        data-muted={muted || undefined}
        data-disabled={disabled || undefined}
        data-expandable={(!isCard && expandable) || undefined}
        aria-expanded={(!isCard && expandable) ? open : undefined}
        aria-current={disabled ? undefined : ariaCurrent}
        onClick={disabled ? undefined : onClick}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className={classes}
      data-active={isActive || undefined}
      data-muted={muted || undefined}
      data-disabled={disabled || undefined}
      data-expandable={(!isCard && expandable) || undefined}
      aria-disabled={disabled || undefined}
      aria-current={disabled ? undefined : ariaCurrent}
    >
      {content}
    </div>
  );
}

export type ListItemCardProps = Omit<ListItemProps, "variant">;

export function ListItemCard(props: ListItemCardProps) {
  return <ListItem variant="card" {...props} />;
}

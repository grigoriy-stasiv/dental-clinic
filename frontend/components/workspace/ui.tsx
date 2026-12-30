import type { IconName } from '@/lib/icons';
import type { ReactNode } from 'react';
import Icon from '../Icon';

export const initials = (s: string) =>
  s
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0] || "")
    .join("")
    .toUpperCase();

export const Avatar = ({ name }: { name: string }) => (
  <span className="avatar">{initials(name)}</span>
);

export const Btn = ({
  children,
  onClick,
  icon,
  small = false,
  primary = false,
  tone,
}: {
  children: ReactNode;
  onClick: () => void;
  icon?: IconName;
  small?: boolean;
  primary?: boolean;
  tone?: "edit" | "delete" | "paid" | "info";
}) => (
  <button
    type="button"
    className={"btn " + (small ? "small " : "") + (primary ? "primary " : "") + (tone ? "action-" + tone : "")}
    onClick={onClick}
  >
    {icon && <Icon name={icon} />} {children}
  </button>
);

export const Pill = ({ status }: { status: string }) => (
  <span
    className={
      "pill " +
      (status === "Очікує"
        ? "pending"
        : status === "Завершено" || status === "Сплачено"
          ? "done"
          : status === "Скасовано"
            ? "cancel"
            : "")
    }
  >
    {status}
  </span>
);

export const Empty = ({ children }: { children: ReactNode }) => (
  <div className="empty">{children}</div>
);

export const Heading = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: ReactNode;
}) => (
  <div className="heading">
    <div>
      <p className="eyebrow">Робочий простір клініки</p>
      <h1>{title}</h1>
      <p className="subtitle">{subtitle}</p>
    </div>
    <div className="actions">{children}</div>
  </div>
);

export const Stat = ({
  title,
  value,
  note,
  icon,
}: {
  title: string;
  value: string | number;
  note: string;
  icon: IconName;
}) => (
  <article className="stat">
    <div className="stat-top">
      <span>{title}</span>
      <span className="stat-icon">
        <Icon name={icon} />
      </span>
    </div>
    <div className="stat-value">{value}</div>
    <div className="stat-note">{note}</div>
  </article>
);

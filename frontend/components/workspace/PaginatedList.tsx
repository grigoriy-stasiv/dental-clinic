"use client";

import { useState, type ReactNode } from "react";

export function PaginatedList<T>({
  items,
  resetKey = "",
  pageSize = 10,
  alwaysShow = false,
  controlsAtTop = false,
  children,
}: {
  items: T[];
  resetKey?: string;
  pageSize?: number;
  alwaysShow?: boolean;
  controlsAtTop?: boolean;
  children: (pageItems: T[]) => ReactNode;
}) {
  const [position, setPosition] = useState({ key: resetKey, page: 1 });
  if (position.key !== resetKey) {
    setPosition({ key: resetKey, page: 1 });
  }
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(position.key === resetKey ? position.page : 1, pages);
  const start = (page - 1) * pageSize;
  const go = (next: number) => setPosition({ key: resetKey, page: Math.max(1, Math.min(next, pages)) });

  const controls = (position: "top" | "bottom") => (
    <nav className="pagination" aria-label={position === "top" ? "Сторінки списку зверху" : "Сторінки списку знизу"}>
      <span className="pagination-summary">
        {items.length ? `${start + 1}–${Math.min(start + pageSize, items.length)} із ${items.length}` : "0 записів"}
      </span>
      <div className="pagination-controls">
        <button type="button" className="btn small" disabled={page === 1} onClick={() => go(page - 1)}>Назад</button>
        <span aria-live="polite">Сторінка {page} із {pages}</span>
        <button type="button" className="btn small" disabled={page === pages} onClick={() => go(page + 1)}>Далі</button>
      </div>
    </nav>
  );
  return (
    <>
      {controlsAtTop && (alwaysShow || pages > 1) && controls("top")}
      {children(items.slice(start, start + pageSize))}
      {((!controlsAtTop && alwaysShow) || pages > 1) && controls("bottom")}
    </>
  );
}

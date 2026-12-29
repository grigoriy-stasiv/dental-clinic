"use client";

import { useState, type ReactNode } from "react";

export function PaginatedList<T>({
  items,
  resetKey = "",
  pageSize = 10,
  children,
}: {
  items: T[];
  resetKey?: string;
  pageSize?: number;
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

  return (
    <>
      {children(items.slice(start, start + pageSize))}
      {pages > 1 && (
        <nav className="pagination" aria-label="Навігація сторінками">
          <span className="pagination-summary">
            {start + 1}–{Math.min(start + pageSize, items.length)} із {items.length}
          </span>
          <div className="pagination-controls">
            <button type="button" className="btn small" disabled={page === 1} onClick={() => go(page - 1)}>
              Назад
            </button>
            <span aria-live="polite">Сторінка {page} із {pages}</span>
            <button type="button" className="btn small" disabled={page === pages} onClick={() => go(page + 1)}>
              Далі
            </button>
          </div>
        </nav>
      )}
    </>
  );
}

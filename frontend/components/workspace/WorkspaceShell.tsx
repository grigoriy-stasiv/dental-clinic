import Image from "next/image";
import Icon from "../Icon";
import type { CurrentUser } from "../ClinicWorkspace";
import { nav } from "./config";
import type { WorkspaceContext } from "./controller";
import { ModalContent } from "./dialogs";
import { CurrentView } from "./navigation";
import { Btn, Empty } from "./ui";

const getInitials = (name?: string) =>
  (name || "DC")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0] || "")
    .join("")
    .toUpperCase();

export default function WorkspaceShell({
  ctx,
  user,
  onLogout,
}: {
  ctx: WorkspaceContext;
  user?: CurrentUser | null;
  onLogout?: () => void;
}) {
  const {
    menu,
    navigate,
    data,
    view,
    setMenu,
    setSearch,
    refreshError,
    retryRefresh,
    loading,
    error,
    setLoading,
    setError,
    reload,
    modal,
    setModal,
    selectedPatient,
    modalTitles,
    formError,
    message,
  } = ctx;

  const userInitials = getInitials(user?.name);

  return (
    <div className="shell">
      <aside className={"sidebar " + (menu ? "open" : "")}>
        <a
          className="brand logo-brand"
          href="#dashboard"
          aria-label="Dental Clinic — огляд"
          onClick={() => navigate("dashboard")}
        >
          <Image
            src="/clinic-logo.jpeg"
            width={480}
            height={370}
            alt="Оксани Стасів — стоматологія"
            priority
          />
        </a>
        <div className="clinic">
          <span className="clinic-icon">
            <Icon name="clinic" />
          </span>
          <div>
            <small>ВАША КЛІНІКА</small>
            <strong>{data.clinic}</strong>
          </div>
        </div>
        <div className="nav-caption">РОБОЧИЙ ПРОСТІР</div>
        <nav aria-label="Навігація">
          {nav.map(([v, i, n]) => (
            <a
              href={"#" + v}
              key={v}
              className={"nav-item " + (view === v ? "active" : "")}
              onClick={(e) => {
                e.preventDefault();
                navigate(v);
              }}
            >
              <Icon name={i} />
              <span>{n}</span>
            </a>
          ))}
        </nav>
        <div className="side-footer">
          <span className="avatar">{userInitials}</span>
          <div>
            <b>{user?.name || "Dental Clinic"}</b>
            <small>{user?.email || "Робочий простір"}</small>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <button
            className="menu-button"
            aria-label="Меню"
            onClick={() => setMenu(!menu)}
          >
            <Icon name="menu" />
          </button>
          <div className="breadcrumb">
            Робочий простір <span>/</span>
            <b>{nav.find((n) => n[0] === view)?.[2]}</b>
          </div>
          <div className="top-actions">
            <span className="demo-pill">
              <i /> MongoDB
            </span>
            <button
              className="round-button"
              aria-label="Пошук пацієнта"
              onClick={() => {
                setSearch("");
                navigate("patients");
              }}
            >
              <Icon name="search" />
            </button>
            <span className="avatar top-avatar" title={user?.name}>
              {userInitials}
            </span>
            {onLogout && (
              <button
                type="button"
                className="btn small logout-btn"
                onClick={onLogout}
              >
                Вийти
              </button>
            )}
          </div>
        </header>
        <main>
          {refreshError && (
            <div className="notice" role="alert">
              Зміни збережено, але список не оновився.{" "}
              <button
                type="button"
                className="text-button"
                onClick={retryRefresh}
              >
                Оновити список
              </button>
            </div>
          )}
          {loading ? (
            <Empty>Завантаження робочого простору…</Empty>
          ) : error ? (
            <section className="card">
              <h2>Не вдалося завантажити дані</h2>
              <p className="notice">{error}</p>
              <p className="muted">
                Перевірте доступність MongoDB та налаштування MONGODB_URI.
              </p>
              <div className="section-block">
                <Btn
                  onClick={() => {
                    setLoading(true);
                    setError("");
                    reload()
                      .catch((e) => setError(e.message))
                      .finally(() => setLoading(false));
                  }}
                >
                  Повторити
                </Btn>
              </div>
            </section>
          ) : (
            <CurrentView ctx={ctx} />
          )}
        </main>
      </div>
      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            className={
              "modal " + (modal.kind === "invoice" ? "invoice-modal " : "") +
              ([
                "patient",
                "perio",
                "print",
                "doctor-patients",
                "file-preview",
              ].includes(modal.kind)
                ? "wide"
                : "")
            }
          >
            <div className="modal-head">
              <h2 id="dialog-title">
                {modal.kind === "patient"
                  ? selectedPatient?.name
                  : modal.kind === "file-preview"
                    ? data.files.find((f) => f.id === modal.id)?.name
                    : modalTitles[modal.kind]}
              </h2>
              <button
                className="round-button"
                aria-label="Закрити"
                onClick={() => setModal(null)}
              >
                <Icon name="close" />
              </button>
            </div>
            {formError && (
              <p className="notice" role="alert">
                {formError}
              </p>
            )}
            <ModalContent ctx={ctx} />
          </section>
        </div>
      )}
      {message && (
        <div id="toast" className="toast-visible" role="status">
          {message}
        </div>
      )}
    </div>
  );
}

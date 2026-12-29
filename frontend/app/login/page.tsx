"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import styles from "./login.module.css";

const API_URL = "";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body =
        mode === "login"
          ? { email, password }
          : { name, email, password, inviteCode };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Помилка авторизації");
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      router.push("/");
    } catch {
      setError("Не вдалося з’єднатися з сервером");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <section className={styles.panel}>
        <div className={styles.brand}>
          <Image
            src="/clinic-logo.jpeg"
            width={480}
            height={370}
            alt="Оксани Стасів — стоматологія"
            priority
          />
        </div>

        <p className={styles.eyebrow}>DENTAL CLINIC</p>
        <h1>{mode === "login" ? "Вхід до кабінету" : "Реєстрація"}</h1>
        <p className={styles.description}>
          Робочий простір стоматологічної клініки
        </p>

        <form className={styles.fields} onSubmit={handleSubmit}>
          {mode === "register" && (
            <>
              <label>
                Ім’я та прізвище
                <input
                  type="text"
                  placeholder="Введіть ваше ім’я"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>

              <label>
                Код доступу адміністратора
                <input
                  type="password"
                  placeholder="Введіть секретний код (необов’язково для першого акаунту)"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                />
              </label>
            </>
          )}

          <label>
            Email
            <input
              type="email"
              placeholder="Введіть email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label>
            Пароль
            <input
              type="password"
              placeholder="Введіть пароль (мін. 6 символів)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </label>

          {error && (
            <p className={`${styles.note} ${styles.errorNote}`}>{error}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading
              ? "Зачекайте..."
              : mode === "login"
                ? "Увійти"
                : "Зареєструватися"}
          </button>
        </form>

        <p className={styles.note}>
          {mode === "login" ? "Немає акаунту? " : "Вже маєте акаунт? "}
          <button
            type="button"
            className={styles.switchBtn}
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Зареєструватися" : "Увійти"}
          </button>
        </p>

        <Link className={styles.back} href="/">
          Повернутися до робочого простору
        </Link>
      </section>
    </main>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useClinicWorkspace } from "./workspace/controller";
import WorkspaceShell from "./workspace/WorkspaceShell";
import styles from "./ClinicWorkspace.module.css";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function ClinicWorkspace() {
  const router = useRouter();
  const ctx = useClinicWorkspace();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("Unauthorized");
        const data = await res.json();
        setUser(data.user);
        setAuthChecking(false);
      })
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        router.replace("/login");
      });
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/login");
  }

  if (authChecking) {
    return <div className={styles.authLoading}>Перевірка доступу...</div>;
  }

  return <WorkspaceShell ctx={ctx} user={user} onLogout={handleLogout} />;
}

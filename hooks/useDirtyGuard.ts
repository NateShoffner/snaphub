"use client";

import { useEffect } from "react";
import { useDirtyContext } from "@/lib/dirty-context";

export function useDirtyGuard(isDirty: boolean) {
  const { setDirty } = useDirtyContext();

  // Register current dirty state with the global context (read by Sidebar)
  useEffect(() => {
    setDirty(isDirty);
    return () => setDirty(false);
  }, [isDirty, setDirty]);

  // Warn on browser close / refresh
  useEffect(() => {
    if (!isDirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);
}

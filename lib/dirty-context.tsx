"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

interface DirtyContextValue {
  isDirty: boolean;
  setDirty: (dirty: boolean) => void;
}

const DirtyContext = createContext<DirtyContextValue>({
  isDirty: false,
  setDirty: () => {},
});

export function DirtyProvider({ children }: { children: ReactNode }) {
  const [isDirty, setIsDirty] = useState(false);
  const setDirty = useCallback((v: boolean) => setIsDirty(v), []);
  return (
    <DirtyContext.Provider value={{ isDirty, setDirty }}>
      {children}
    </DirtyContext.Provider>
  );
}

export function useDirtyContext() {
  return useContext(DirtyContext);
}

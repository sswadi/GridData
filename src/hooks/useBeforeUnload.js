import { useEffect } from "react";

// Attaches a beforeunload listener when the user has unsaved row changes.

export function useBeforeUnload(shouldWarn) {
  useEffect(() => {
    if (!shouldWarn) return;

    const onUnload = (e) => {
      e.preventDefault();
      e.returnValue = ""; // required for Chrome
    };

    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [shouldWarn]);
}

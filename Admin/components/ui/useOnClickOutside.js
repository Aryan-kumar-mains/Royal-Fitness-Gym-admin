"use client";

import { useEffect } from "react";

export function useOnClickOutside(ref, handler, isEnabled = true) {
  useEffect(() => {
    if (!isEnabled) return undefined;

    function onPointerDown(event) {
      if (ref.current && !ref.current.contains(event.target)) handler();
    }
    function onKeyDown(event) {
      if (event.key === "Escape") handler();
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [ref, handler, isEnabled]);
}

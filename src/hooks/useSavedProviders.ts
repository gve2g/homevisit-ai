import { useCallback, useEffect, useState } from "react";
import type { Provider } from "../types/provider";

const STORAGE_KEY = "homevisit_saved_providers_v1";
const MAX_SAVED = 4;

function loadInitial(): Provider[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_SAVED) : [];
  } catch {
    return [];
  }
}

export function useSavedProviders() {
  const [saved, setSaved] = useState<Provider[]>(loadInitial);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Ignore storage quota errors
    }
  }, [saved]);

  const isSaved = useCallback(
    (providerId: string) => saved.some((p) => p.provider_id === providerId),
    [saved]
  );

  const toggleSave = useCallback((provider: Provider): { added: boolean; limitReached?: boolean } => {
    let result: { added: boolean; limitReached?: boolean } = { added: false };
    setSaved((prev) => {
      if (prev.some((p) => p.provider_id === provider.provider_id)) {
        result = { added: false };
        return prev.filter((p) => p.provider_id !== provider.provider_id);
      }
      if (prev.length >= MAX_SAVED) {
        result = { added: false, limitReached: true };
        return prev;
      }
      result = { added: true };
      return [...prev, provider];
    });
    return result;
  }, []);

  const removeSaved = useCallback((providerId: string) => {
    setSaved((prev) => prev.filter((p) => p.provider_id !== providerId));
  }, []);

  const clearSaved = useCallback(() => setSaved([]), []);

  return { saved, isSaved, toggleSave, removeSaved, clearSaved, maxSaved: MAX_SAVED };
}

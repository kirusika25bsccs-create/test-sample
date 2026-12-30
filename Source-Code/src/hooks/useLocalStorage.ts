import { useEffect, useState } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T, syncAcrossTabs = false) {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      const serializedValue = JSON.stringify(storedValue);
      if (window.localStorage.getItem(key) !== serializedValue) {
        window.localStorage.setItem(key, serializedValue);
      }
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }, [key, storedValue]);

  useEffect(() => {
    if (!syncAcrossTabs) return;

    const syncStoredValue = (event: StorageEvent) => {
      if (
        event.storageArea !== window.localStorage ||
        (event.key !== key && event.key !== null)
      ) {
        return;
      }

      if (event.newValue === null) {
        setStoredValue(initialValue);
        return;
      }

      try {
        setStoredValue(JSON.parse(event.newValue) as T);
      } catch (error) {
        console.error(`Could not sync local storage key "${key}".`, error);
      }
    };

    window.addEventListener('storage', syncStoredValue);
    return () => window.removeEventListener('storage', syncStoredValue);
  }, [initialValue, key, syncAcrossTabs]);

  return [storedValue, setStoredValue] as const;
}

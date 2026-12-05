// Saving on the device. No accounts, no server.
export const SAVE_KEY = 'mini-capybara-study/v1';

export function memoryStorage() {
  const map = new Map();
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => void map.set(key, String(value)),
  };
}

/** The browser's localStorage, or memory if it is unavailable (Node, blocked storage). */
export function deviceStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch {
    // Accessing localStorage can throw when the browser blocks it.
  }
  return memoryStorage();
}

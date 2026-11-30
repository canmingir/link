export function localStorageAvailable() {
  try {
    const key = "__some_random_key_you_are_not_going_to_use__";
    window.localStorage.setItem(key, key);
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function clearLinkStorage() {
  if (!localStorageAvailable()) {
    return;
  }

  Object.keys(window.localStorage)
    .filter((key) => key.startsWith("link."))
    .forEach((key) => window.localStorage.removeItem(key));
}

export function localStorageGetItem(key: string, defaultValue = "") {
  const storageAvailable = localStorageAvailable();

  let value: string | undefined;

  if (storageAvailable) {
    value = localStorage.getItem(key) || defaultValue;
  }

  return value;
}

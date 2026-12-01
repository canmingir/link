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

export function localStorageGetItem(key: string, defaultValue = "") {
  const storageAvailable = localStorageAvailable();

  let value: string | undefined;

  if (storageAvailable) {
    value = localStorage.getItem(key) || defaultValue;
  }

  return value;
}

export function resetProjectSelection() {
  window.localStorage.removeItem("link.projectid");

  Object.keys(window.localStorage).forEach((key) => {
    if (key.endsWith(".landinglevel")) {
      window.localStorage.setItem(key, "0");
    }
  });

  window.dispatchEvent(new Event("storage"));
}

export function clearStoragePreservingKeys() {
  const preserved: Record<string, string | null> = {};

  Object.keys(window.localStorage).forEach((key) => {
    if (key === "link.projectid" || key.endsWith(".landinglevel")) {
      preserved[key] = window.localStorage.getItem(key);
    }
  });

  window.localStorage.clear();

  Object.entries(preserved).forEach(([key, value]) => {
    if (value !== null) {
      window.localStorage.setItem(key, value);
    }
  });
}


export const loadData = <T,>(key: string, defaultValue: T): T => {
  const stored = localStorage.getItem(key);
  if (!stored) return defaultValue;
  try {
    return JSON.parse(stored) as T;
  } catch {
    return defaultValue;
  }
};

export const saveData = (key: string, data: any): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

/**
 * Safely extracts an array from various API response formats
 * Tries common keys in order of likelihood
 * @param data - The data to extract from
 * @param fallbackKey - Optional key to check before generic keys
 * @returns An array or empty array if no array found
 */
export function extractArray(data: unknown, fallbackKey?: string): unknown[] {
  // If data is already an array, return it
  if (Array.isArray(data)) return data;
  
  // If data is not an object, return empty array
  if (!data || typeof data !== "object") return [];
  
  const obj = data as Record<string, unknown>;
  
  // Check fallback key first if provided
  if (fallbackKey && Array.isArray(obj[fallbackKey])) {
    return obj[fallbackKey];
  }
  
  // Try common keys in order
  for (const key of [
    "data",
    "items",
    "results",
    "schedule",
    "applications",
    "loans",
    "agreements",
    "payments",
  ]) {
    if (Array.isArray(obj[key])) return obj[key];
  }
  
  // Last resort: return empty array with warning in development
  if (process.env.NODE_ENV === "development") {
    console.warn("extractArray: Could not find array in response object", obj);
  }
  
  return [];
}

/**
 * Safely gets a value from an object with null/undefined checks
 * @param obj - The object to get from
 * @param path - The path to the value (e.g. "user.profile.name")
 * @param defaultValue - Default value if path not found
 * @returns The value or default value
 */
export function safeGet<T = unknown>(
  obj: unknown,
  path: string,
  defaultValue?: T
): T | undefined {
  if (!obj || typeof obj !== "object") return defaultValue;
  
  const keys = path.split(".");
  let current = obj as any;
  
  for (const key of keys) {
    if (current?.[key] === undefined || current?.[key] === null) {
      return defaultValue;
    }
    current = current[key];
  }
  
  return current ?? defaultValue;
}

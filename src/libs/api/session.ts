const ACCESS_TOKEN_KEY = "ecom.admin.accessToken";
const REFRESH_TOKEN_KEY = "ecom.admin.refreshToken";

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

function readStorage(key: string): string | null | undefined {
  try {
    return localStorage.getItem(key);
  } catch {
    return undefined;
  }
}

function writeStorage(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Fallback: in-memory only
  }
}

export interface Session {
  getAccessToken(): string | null;
  getRefreshToken(): string | null;
  set(tokens: TokenPair): void;
  clear(): void;
  onExpired(listener: () => void): () => void;
  notifyExpired(): void;
}

export function createSession(): Session {
  let accessToken: string | null = null;
  let refreshToken: string | null = null;
  const listeners = new Set<() => void>();

  const read = (key: string, inMemory: string | null) => {
    const stored = readStorage(key);
    return stored === undefined ? inMemory : stored;
  };

  return {
    getAccessToken: () => read(ACCESS_TOKEN_KEY, accessToken),
    getRefreshToken: () => read(REFRESH_TOKEN_KEY, refreshToken),
    set(tokens) {
      accessToken = tokens.accessToken;
      refreshToken = tokens.refreshToken;
      writeStorage(ACCESS_TOKEN_KEY, tokens.accessToken);
      writeStorage(REFRESH_TOKEN_KEY, tokens.refreshToken);
    },
    clear() {
      accessToken = null;
      refreshToken = null;
      writeStorage(ACCESS_TOKEN_KEY, null);
      writeStorage(REFRESH_TOKEN_KEY, null);
    },
    onExpired(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    notifyExpired() {
      for (const listener of listeners) {
        try {
          listener();
        } catch {
          // ignore listener errors
        }
      }
    },
  };
}

export const session = createSession();

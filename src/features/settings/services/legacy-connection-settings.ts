/** Where an older version of the settings page kept the server address and a pasted access token. */
const LEGACY_CONNECTION_KEY = "ecom_admin_api_config";

/**
 * The settings page used to let an admin type a server address and paste an access token, and kept
 * both in localStorage as plain text. That page is gone; this removes what it left behind so a
 * token does not stay in the browser for nothing.
 */
export function forgetLegacyConnectionSettings(): void {
  try {
    localStorage.removeItem(LEGACY_CONNECTION_KEY);
  } catch {
    // Storage is blocked: there is nothing stored to remove
  }
}

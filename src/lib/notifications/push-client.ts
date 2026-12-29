import { clearStoredPushToken, isValidExpoPushToken } from './push-token';

export interface SendTestPushInput {
  token: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

export interface SendTestPushResult {
  ok: boolean;
  ticketId: string | null;
  error: string | null;
  deviceNotRegistered: boolean;
}

export interface CheckReceiptsResult {
  ok: boolean;
  receipts: Record<string, { status: string; message?: string; details?: { error?: string } }>;
  hasDeviceNotRegistered: boolean;
  error: string | null;
}

/**
 * Reads the optional push backend URL from `EXPO_PUBLIC_PUSH_BACKEND_URL`.
 * Returns `null` when no backend is configured.
 */
export function getPushBackendUrl(): string | null {
  const raw = process.env.EXPO_PUBLIC_PUSH_BACKEND_URL;
  if (typeof raw !== 'string') {
    return null;
  }
  const trimmed = raw.trim().replace(/\/+$/, '');
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Sends a user-initiated test push request to the configured backend service.
 * Never embeds private Expo credentials in the mobile app.
 */
export async function sendTestPushViaBackend(
  input: SendTestPushInput,
): Promise<SendTestPushResult> {
  const backendUrl = getPushBackendUrl();
  if (!backendUrl) {
    return {
      ok: false,
      ticketId: null,
      error: 'Push backend URL is not configured (EXPO_PUBLIC_PUSH_BACKEND_URL).',
      deviceNotRegistered: false,
    };
  }

  if (!isValidExpoPushToken(input.token)) {
    return {
      ok: false,
      ticketId: null,
      error: 'Invalid Expo Push Token.',
      deviceNotRegistered: false,
    };
  }

  try {
    const response = await fetch(`${backendUrl}/api/push/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });

    const json = (await response.json().catch(() => null)) as {
      ok?: boolean;
      ticketId?: string | null;
      error?: string;
      deviceNotRegistered?: boolean;
    } | null;

    if (json?.deviceNotRegistered) {
      await clearStoredPushToken();
    }

    if (!response.ok || !json?.ok) {
      return {
        ok: false,
        ticketId: json?.ticketId ?? null,
        error: json?.error ?? `Backend returned HTTP ${response.status}.`,
        deviceNotRegistered: Boolean(json?.deviceNotRegistered),
      };
    }

    return {
      ok: true,
      ticketId: json.ticketId ?? null,
      error: null,
      deviceNotRegistered: false,
    };
  } catch (err) {
    return {
      ok: false,
      ticketId: null,
      error: err instanceof Error ? err.message : 'Network error contacting push backend.',
      deviceNotRegistered: false,
    };
  }
}

/**
 * Checks Expo Push receipts via the configured backend service.
 */
export async function checkPushReceiptsViaBackend(
  ticketIds: string[],
): Promise<CheckReceiptsResult> {
  const backendUrl = getPushBackendUrl();
  if (!backendUrl) {
    return {
      ok: false,
      receipts: {},
      hasDeviceNotRegistered: false,
      error: 'Push backend URL is not configured.',
    };
  }

  try {
    const response = await fetch(`${backendUrl}/api/push/receipts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ticketIds }),
    });

    const json = (await response.json().catch(() => null)) as CheckReceiptsResult | null;
    if (json?.hasDeviceNotRegistered) {
      await clearStoredPushToken();
    }

    if (!response.ok || !json?.ok) {
      return {
        ok: false,
        receipts: json?.receipts ?? {},
        hasDeviceNotRegistered: Boolean(json?.hasDeviceNotRegistered),
        error: json?.error ?? `Backend returned HTTP ${response.status}.`,
      };
    }

    return json;
  } catch (err) {
    return {
      ok: false,
      receipts: {},
      hasDeviceNotRegistered: false,
      error: err instanceof Error ? err.message : 'Network error checking push receipts.',
    };
  }
}

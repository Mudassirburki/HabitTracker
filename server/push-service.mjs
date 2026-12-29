const EXPO_PUSH_SEND_URL = 'https://exp.host/--/api/v2/push/send';
const EXPO_PUSH_RECEIPTS_URL = 'https://exp.host/--/api/v2/push/getReceipts';
const EXPO_TOKEN_REGEX = /^Expo(nent)?PushToken\[[^\]]+\]$/;

/**
 * Redacts an Expo Push Token for safe logging without exposing full token values.
 */
export function redactToken(token) {
  if (typeof token !== 'string' || token.length < 12) {
    return '[invalid-token]';
  }
  return `${token.slice(0, 18)}...${token.slice(-4)}`;
}

export function isValidExpoPushToken(token) {
  return typeof token === 'string' && EXPO_TOKEN_REGEX.test(token.trim());
}

export function validatePushPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    return 'Request body must be a JSON object.';
  }
  if (!isValidExpoPushToken(payload.to)) {
    return 'Invalid Expo Push Token format.';
  }
  if (typeof payload.title !== 'string' || !payload.title.trim()) {
    return 'Notification title is required.';
  }
  if (typeof payload.body !== 'string' || !payload.body.trim()) {
    return 'Notification body is required.';
  }
  if (payload.data !== undefined && (typeof payload.data !== 'object' || payload.data === null)) {
    return 'Notification data must be an object when provided.';
  }
  return null;
}

async function fetchWithRetry(url, options, { fetchImpl = fetch, maxRetries = 2, baseDelayMs = 300 } = {}) {
  let lastError = null;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      const response = await fetchImpl(url, options);
      if (response.status >= 500 && attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, baseDelayMs * (attempt + 1)));
        continue;
      }
      return response;
    } catch (err) {
      lastError = err;
      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, baseDelayMs * (attempt + 1)));
      }
    }
  }

  throw lastError ?? new Error('Network request failed.');
}

/**
 * Creates a push notification service that tracks tickets and deactivated tokens.
 * Never logs or returns private server credentials (`EXPO_ACCESS_TOKEN`).
 */
export function createPushService({
  fetchImpl = fetch,
  accessToken = process.env.EXPO_ACCESS_TOKEN,
  baseDelayMs = 300,
} = {}) {
  const deactivatedTokens = new Set();
  const ticketTokenMap = new Map();

  function buildHeaders() {
    const headers = {
      Accept: 'application/json',
      'Accept-Encoding': 'gzip, deflate',
      'Content-Type': 'application/json',
    };
    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }
    return headers;
  }

  async function sendPushNotification(payload) {
    const validationError = validatePushPayload(payload);
    if (validationError) {
      return { ok: false, statusCode: 400, error: validationError };
    }

    const token = payload.to.trim();
    if (deactivatedTokens.has(token)) {
      return {
        ok: false,
        statusCode: 410,
        error: 'Token is deactivated due to DeviceNotRegistered.',
        deviceNotRegistered: true,
      };
    }

    const message = {
      to: token,
      title: payload.title.trim(),
      body: payload.body.trim(),
      sound: 'default',
      priority: 'high',
      channelId: 'habit-reminders',
      data: payload.data ?? {},
    };

    try {
      const response = await fetchWithRetry(
        EXPO_PUSH_SEND_URL,
        {
          method: 'POST',
          headers: buildHeaders(),
          body: JSON.stringify(message),
        },
        { fetchImpl, baseDelayMs },
      );

      const json = await response.json().catch(() => null);
      if (!response.ok) {
        return {
          ok: false,
          statusCode: response.status,
          error: json?.errors?.[0]?.message ?? `Expo Push API HTTP ${response.status}`,
        };
      }

      const ticket = Array.isArray(json?.data) ? json.data[0] : json?.data;
      if (!ticket || typeof ticket !== 'object') {
        return { ok: false, statusCode: 502, error: 'Malformed Expo Push ticket response.' };
      }

      if (ticket.status === 'error') {
        const errorCode = ticket.details?.error ?? 'UnknownTicketError';
        const deviceNotRegistered = errorCode === 'DeviceNotRegistered';
        if (deviceNotRegistered) {
          deactivatedTokens.add(token);
        }
        return {
          ok: false,
          statusCode: deviceNotRegistered ? 410 : 400,
          ticketStatus: 'error',
          errorCode,
          error: ticket.message ?? errorCode,
          deviceNotRegistered,
        };
      }

      if (ticket.id) {
        ticketTokenMap.set(ticket.id, token);
      }

      return {
        ok: true,
        statusCode: 200,
        ticketStatus: 'ok',
        ticketId: ticket.id ?? null,
        deviceNotRegistered: false,
      };
    } catch (err) {
      return {
        ok: false,
        statusCode: 503,
        error: err instanceof Error ? err.message : 'Failed to reach Expo Push Service.',
      };
    }
  }

  async function checkPushReceipts(ticketIds) {
    if (!Array.isArray(ticketIds) || ticketIds.length === 0) {
      return { ok: false, statusCode: 400, error: 'ticketIds must be a non-empty array.' };
    }

    const cleanIds = ticketIds.filter((id) => typeof id === 'string' && id.trim().length > 0);
    if (cleanIds.length === 0) {
      return { ok: false, statusCode: 400, error: 'No valid ticket IDs provided.' };
    }

    try {
      const response = await fetchWithRetry(
        EXPO_PUSH_RECEIPTS_URL,
        {
          method: 'POST',
          headers: buildHeaders(),
          body: JSON.stringify({ ids: cleanIds }),
        },
        { fetchImpl, baseDelayMs },
      );

      const json = await response.json().catch(() => null);
      if (!response.ok) {
        return {
          ok: false,
          statusCode: response.status,
          error: json?.errors?.[0]?.message ?? `Expo Receipts API HTTP ${response.status}`,
        };
      }

      const receipts = json?.data && typeof json.data === 'object' ? json.data : {};
      const deactivated = [];

      for (const [ticketId, receipt] of Object.entries(receipts)) {
        if (receipt?.status === 'error' && receipt?.details?.error === 'DeviceNotRegistered') {
          const token = ticketTokenMap.get(ticketId);
          if (token) {
            deactivatedTokens.add(token);
            deactivated.push(redactToken(token));
          }
        }
      }

      return {
        ok: true,
        statusCode: 200,
        receipts,
        deactivatedTokens: deactivated,
        hasDeviceNotRegistered: Object.values(receipts).some(
          (r) => r?.status === 'error' && r?.details?.error === 'DeviceNotRegistered',
        ),
      };
    } catch (err) {
      return {
        ok: false,
        statusCode: 503,
        error: err instanceof Error ? err.message : 'Failed to fetch Expo Push receipts.',
      };
    }
  }

  return {
    sendPushNotification,
    checkPushReceipts,
    isTokenDeactivated: (token) => deactivatedTokens.has(token),
  };
}

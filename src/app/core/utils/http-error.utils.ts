export interface HttpErrorLike {
  status?: number;
  error?: { message?: string | string[] } | string | null;
  message?: string;
}

const CONNECTION_ERROR_MESSAGE =
  'No se pudo conectar con el servidor. Verifica tu conexión e intenta de nuevo.';

const KNOWN_ERROR_TRANSLATIONS: Record<string, string> = {
  'invalid credentials': 'Credenciales inválidas.',
  'email or username already exists':
    'El correo electrónico o nombre de usuario ya está registrado.',
  unauthorized: 'No autorizado. Inicia sesión nuevamente.',
  forbidden: 'No tienes permisos para realizar esta acción.',
  'forbidden resource': 'No tienes permisos para acceder a este recurso.',
  'not found': 'El recurso solicitado no fue encontrado.',
  'bad request': 'La solicitud contiene datos inválidos.',
  conflict: 'Ya existe un registro con esos datos.',
  'internal server error':
    'Ocurrió un error interno en el servidor. Intenta de nuevo más tarde.',
  'too many requests': 'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
  'throttlerexception: too many requests':
    'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
  'validation failed (uuid is expected)': 'Identificador inválido.',
};

function translateKnownMessage(message: string): string {
  const normalized = message.trim();
  return KNOWN_ERROR_TRANSLATIONS[normalized.toLowerCase()] ?? normalized;
}

export function extractHttpErrorMessage(err: unknown, fallback: string): string {
  if (!err || typeof err !== 'object') {
    return fallback;
  }

  const httpErr = err as HttpErrorLike;

  if (httpErr.status === 0) {
    return CONNECTION_ERROR_MESSAGE;
  }

  const body = httpErr.error;
  if (body && typeof body === 'object' && 'message' in body) {
    const raw = body.message;
    if (Array.isArray(raw)) {
      const messages = raw
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map(translateKnownMessage);
      if (messages.length > 0) {
        return messages.join(' · ');
      }
    } else if (typeof raw === 'string' && raw.trim().length > 0) {
      return translateKnownMessage(raw);
    }
  }

  if (
    typeof httpErr.message === 'string' &&
    httpErr.message.trim().length > 0 &&
    !httpErr.message.trim().startsWith('Http failure')
  ) {
    return translateKnownMessage(httpErr.message);
  }

  return fallback;
}

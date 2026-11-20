import { describe, expect, it } from 'vitest';
import { extractHttpErrorMessage } from './http-error.utils';

describe('extractHttpErrorMessage', () => {
  const fallback = 'Error genérico en español.';

  it('retorna el fallback cuando el error es nulo, indefinido o primitivo', () => {
    expect(extractHttpErrorMessage(null, fallback)).toBe(fallback);
    expect(extractHttpErrorMessage(undefined, fallback)).toBe(fallback);
    expect(extractHttpErrorMessage('boom', fallback)).toBe(fallback);
  });

  it('retorna mensaje de conexión en español cuando status es 0', () => {
    expect(
      extractHttpErrorMessage(
        { status: 0, message: 'Http failure response for /api/v1/projects: 0 Unknown Error' },
        fallback
      )
    ).toBe('No se pudo conectar con el servidor. Verifica tu conexión e intenta de nuevo.');
  });

  it('ignora mensajes técnicos de Angular HttpErrorResponse que inician con Http failure', () => {
    expect(
      extractHttpErrorMessage(
        {
          status: 500,
          message: 'Http failure response for /api/v1/projects: 500 Internal Server Error',
        },
        fallback
      )
    ).toBe(fallback);
  });

  it('une con punto medio arreglos de mensajes de validación y traduce entradas conocidas', () => {
    expect(
      extractHttpErrorMessage(
        {
          error: {
            message: ['Unauthorized', 'El título es obligatorio.'],
          },
        },
        fallback
      )
    ).toBe('No autorizado. Inicia sesión nuevamente. · El título es obligatorio.');
  });

  it('traduce mensajes conocidos en inglés del backend o framework', () => {
    expect(extractHttpErrorMessage({ error: { message: 'Invalid credentials' } }, fallback)).toBe(
      'Credenciales inválidas.'
    );
    expect(extractHttpErrorMessage({ error: { message: 'Forbidden' } }, fallback)).toBe(
      'No tienes permisos para realizar esta acción.'
    );
    expect(extractHttpErrorMessage({ error: { message: 'Unauthorized' } }, fallback)).toBe(
      'No autorizado. Inicia sesión nuevamente.'
    );
    expect(
      extractHttpErrorMessage(
        { error: { message: 'Validation failed (uuid is expected)' } },
        fallback
      )
    ).toBe('Identificador inválido.');
  });

  it('mantiene sin cambios los mensajes que ya vienen en español', () => {
    expect(
      extractHttpErrorMessage({ error: { message: 'Proyecto no encontrado.' } }, fallback)
    ).toBe('Proyecto no encontrado.');
  });

  it('conserva message directo cuando no inicia con Http failure', () => {
    expect(extractHttpErrorMessage({ message: 'net' }, fallback)).toBe('net');
  });
});

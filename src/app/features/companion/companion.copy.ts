import { CompanionSummary } from '../../core/models/companion.model';

const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/** Línea de Kibo según su ánimo y el contexto real del día. Función pura, sin tono de alarma. */
export const companionMessage = (summary: CompanionSummary | null): string => {
  if (!summary) return 'Kibo está despertando.';
  switch (summary.mood) {
    case 'RESTING':
      return 'Todo cumplido por hoy. Puedes descansar.';
    case 'FOCUSED':
      return 'En enfoque. Un bloque a la vez.';
    case 'TIRED':
      return `${plural(summary.stagnantCount, 'tarea lleva', 'tareas llevan')} más de 48 horas sin moverse.`;
    case 'HAPPY':
      return `Buen ritmo: ${plural(summary.completedToday, 'tarea completada', 'tareas completadas')} hoy.`;
    default:
      return summary.pendingToday > 0
        ? `Tienes ${plural(summary.pendingToday, 'tarea', 'tareas')} para hoy. Empieza por una.`
        : 'Sin pendientes por ahora.';
  }
};

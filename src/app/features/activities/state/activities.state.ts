import { createEntityAdapter, EntityState } from '@ngrx/entity';
import { ActivityItem, ProjectActivityItem } from '../../../core/models/activity.model';

export interface ActivitiesState extends EntityState<ActivityItem> {
  selectedActivityId: string | null;
  isLoading: boolean;
  isSubmitting: boolean;
  completingIds: string[];
  error: string | null;
  levelUpInfo: { level: number; totalXp: number } | null;
  projectActivities: ProjectActivityItem[];
  isLoadingSchedule: boolean;
}

export const activityAdapter = createEntityAdapter<ActivityItem>({
  selectId: (item: ActivityItem) => item.activityId,
  sortComparer: (a, b) => {
    // Pendientes primero, luego por título alfabéticamente
    if (a.status === b.status) {
      return a.title.localeCompare(b.title);
    }
    return a.status === 'PENDING' ? -1 : 1;
  },
});

export const initialActivitiesState: ActivitiesState = activityAdapter.getInitialState({
  selectedActivityId: null,
  isLoading: false,
  isSubmitting: false,
  completingIds: [],
  error: null,
  levelUpInfo: null,
  projectActivities: [],
  isLoadingSchedule: false,
});


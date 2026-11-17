import {
  AdminActivity,
  AdminUser,
  GamificationSettings,
} from '../../../core/models/admin.model';

export interface AdminState {
  users: AdminUser[];
  activities: AdminActivity[];
  settings: GamificationSettings | null;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  message: string | null;
}

export const initialAdminState: AdminState = {
  users: [],
  activities: [],
  settings: null,
  isLoading: false,
  isSaving: false,
  error: null,
  message: null,
};

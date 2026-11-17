import {
  ActivityProgress,
  DateRangeFilter,
  MemberContribution,
  PredefinedDateRange,
  ProjectSummary,
  ProjectTrends,
} from '../../../core/models/report.model';

import { toIsoDate } from '../../../core/utils/date.utils';

export interface ReportsState {
  summary: ProjectSummary | null;
  trends: ProjectTrends | null;
  members: MemberContribution[];
  activities: ActivityProgress[];
  dateRange: DateRangeFilter;
  isLoading: boolean;
  error: string | null;
}

export function calculateDateRange(
  preset: PredefinedDateRange,
  refDate: Date = new Date()
): DateRangeFilter {
  const today = new Date(refDate);
  const fromDate = new Date(refDate);
  if (preset === 'LAST_7_DAYS') {
    fromDate.setUTCDate(today.getUTCDate() - 6);
  } else if (preset === 'LAST_30_DAYS') {
    fromDate.setUTCDate(today.getUTCDate() - 29);
  } else if (preset === 'THIS_MONTH') {
    fromDate.setUTCDate(1);
  }

  return {
    preset,
    from: toIsoDate(fromDate),
    to: toIsoDate(today),
  };
}

export function getDefaultDateRange(): DateRangeFilter {
  return calculateDateRange('LAST_7_DAYS');
}

export const initialReportsState: ReportsState = {
  summary: null,
  trends: null,
  members: [],
  activities: [],
  dateRange: getDefaultDateRange(),
  isLoading: false,
  error: null,
};


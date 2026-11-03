import {
  DateRangeFilter,
  MemberContribution,
  PredefinedDateRange,
  ProjectSummary,
  ProjectTrends,
} from '../../../core/models/report.model';

export interface ReportsState {
  summary: ProjectSummary | null;
  trends: ProjectTrends | null;
  members: MemberContribution[];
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
    fromDate.setDate(today.getDate() - 6);
  } else if (preset === 'LAST_30_DAYS') {
    fromDate.setDate(today.getDate() - 29);
  } else if (preset === 'THIS_MONTH') {
    fromDate.setDate(1);
  }

  return {
    preset,
    from: fromDate.toISOString().substring(0, 10),
    to: today.toISOString().substring(0, 10),
  };
}

export function getDefaultDateRange(): DateRangeFilter {
  return calculateDateRange('LAST_7_DAYS');
}

export const initialReportsState: ReportsState = {
  summary: null,
  trends: null,
  members: [],
  dateRange: getDefaultDateRange(),
  isLoading: false,
  error: null,
};


import { inject, Injectable } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { forkJoin, of } from 'rxjs';
import { catchError, map, switchMap, withLatestFrom } from 'rxjs/operators';
import { extractHttpErrorMessage } from '../../../core/utils/http-error.utils';
import { ReportsService } from '../services/reports.service';
import { ReportsApiActions, ReportsPageActions } from './reports.actions';
import { reportsFeature } from './reports.feature';

@Injectable()
export class ReportsEffects {
  private readonly actions$ = inject(Actions);
  private readonly reportsService = inject(ReportsService);
  private readonly store = inject(Store);

  loadReportsOnEnter$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsPageActions.enter, ReportsPageActions.refreshData),
      withLatestFrom(this.store.select(reportsFeature.selectDateRange)),
      switchMap(([{ projectId }, dateRange]) =>
        forkJoin({
          summary: this.reportsService.getSummary(projectId),
          trends: this.reportsService.getTrends(
            projectId,
            dateRange.from,
            dateRange.to
          ),
          members: this.reportsService.getMemberContributions(projectId),
          activities: this.reportsService.getActivityProgress(projectId),
        }).pipe(
          map((data) => ReportsApiActions.loadReportsSuccess(data)),
          catchError((err: unknown) =>
            of(
              ReportsApiActions.loadReportsFailure({
                error: extractHttpErrorMessage(err, 'Error al cargar los reportes.'),
              })
            )
          )
        )
      )
    )
  );

  loadTrendsOnDateChange$ = createEffect(() =>
    this.actions$.pipe(
      ofType(ReportsPageActions.changeDatePreset),
      withLatestFrom(this.store.select(reportsFeature.selectDateRange)),
      switchMap(([{ projectId }, dateRange]) =>
        this.reportsService
          .getTrends(projectId, dateRange.from, dateRange.to)
          .pipe(
            map((trends) => ReportsApiActions.loadTrendsSuccess({ trends })),
            catchError((err: unknown) =>
              of(
                ReportsApiActions.loadTrendsFailure({
                  error: extractHttpErrorMessage(err, 'Error al actualizar las tendencias.'),
                })
              )
            )
          )
      )
    )
  );
}


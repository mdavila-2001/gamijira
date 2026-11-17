import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { Chart, ChartConfiguration, ChartData, registerables } from 'chart.js';
import { resolveChartTheme } from '../../utils/chart-theme';

Chart.register(...registerables);

@Component({
  selector: 'app-activity-progress-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './activity-progress-chart.component.html',
  styleUrl: './activity-progress-chart.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityProgressChartComponent
  implements AfterViewInit, OnChanges, OnDestroy
{
  @ViewChild('canvasRef') canvasRef?: ElementRef<HTMLCanvasElement>;
  @Input() data: ChartData<'bar'> | null = null;

  public chart?: Chart<'bar'>;

  ngAfterViewInit(): void {
    if (this.data && this.canvasRef) {
      this.initChart();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data'] && this.canvasRef) {
      if (this.chart) {
        if (this.data) {
          this.chart.data = this.data;
          this.chart.update('none');
        }
      } else if (this.data) {
        this.initChart();
      }
    }
  }

  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
      this.chart = undefined;
    }
  }

  private initChart(): void {
    if (!this.canvasRef || !this.data) return;

    if (this.chart) {
      this.chart.destroy();
    }

    const ctx = this.canvasRef.nativeElement.getContext('2d');
    if (!ctx) return;

    const theme = resolveChartTheme();

    const config: ChartConfiguration<'bar'> = {
      type: 'bar',
      data: this.data,
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            align: 'end',
            labels: {
              color: theme.textSecondary,
              boxWidth: 10,
              font: {
                family: theme.fontSans,
                size: 11,
              },
            },
          },
          tooltip: {
            backgroundColor: theme.bgElevated,
            borderColor: theme.borderDefault,
            borderWidth: 1,
            titleColor: theme.textSecondary,
            bodyColor: theme.textSecondary,
          },
        },
        scales: {
          x: {
            stacked: true,
            ticks: {
              color: theme.textTertiary,
              precision: 0,
              font: { size: 11 },
            },
            grid: {
              color: theme.borderSubtle,
            },
          },
          y: {
            stacked: true,
            ticks: {
              color: theme.textTertiary,
              font: { size: 11 },
            },
            grid: {
              color: theme.borderSubtle,
            },
          },
        },
      },
    };

    this.chart = new Chart(ctx, config);
  }
}

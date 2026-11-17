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
  selector: 'app-line-trend-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './line-trend-chart.component.html',
  styleUrl: './line-trend-chart.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LineTrendChartComponent
  implements AfterViewInit, OnChanges, OnDestroy
{
  @ViewChild('canvasRef') canvasRef?: ElementRef<HTMLCanvasElement>;
  @Input() data: ChartData<'line'> | null = null;

  public chart?: Chart<'line'>;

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

    const config: ChartConfiguration<'line'> = {
      type: 'line',
      data: this.data,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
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
            ticks: {
              color: theme.textTertiary,
              font: { size: 11 },
            },
            grid: {
              color: theme.borderSubtle,
            },
          },
          y: {
            type: 'linear',
            position: 'left',
            ticks: {
              color: theme.success,
              precision: 0,
              font: { size: 11 },
            },
            grid: {
              color: theme.borderSubtle,
            },
            title: {
              display: true,
              text: 'Tareas Completadas',
              color: theme.success,
              font: { size: 11 },
            },
          },
          y1: {
            type: 'linear',
            position: 'right',
            ticks: {
              color: theme.warning,
              font: { size: 11 },
            },
            grid: {
              drawOnChartArea: false,
            },
            title: {
              display: true,
              text: 'XP Generado',
              color: theme.warning,
              font: { size: 11 },
            },
          },
        },
      },
    };

    this.chart = new Chart(ctx, config);
  }
}

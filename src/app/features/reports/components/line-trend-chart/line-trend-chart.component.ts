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

Chart.register(...registerables);

@Component({
  selector: 'app-line-trend-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './line-trend-chart.component.html',
  styleUrl: './line-trend-chart.component.scss',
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
              color: '#94A3B8',
              boxWidth: 12,
              font: {
                family: 'Inter, sans-serif',
                size: 12,
              },
            },
          },
        },
        scales: {
          x: {
            ticks: {
              color: '#94A3B8',
              font: { size: 11 },
            },
            grid: {
              color: 'rgba(51, 65, 85, 0.3)',
            },
          },
          y: {
            type: 'linear',
            position: 'left',
            ticks: {
              color: '#10B981',
              precision: 0,
              font: { size: 11 },
            },
            grid: {
              color: 'rgba(51, 65, 85, 0.3)',
            },
            title: {
              display: true,
              text: 'Tareas Completadas',
              color: '#10B981',
              font: { size: 11 },
            },
          },
          y1: {
            type: 'linear',
            position: 'right',
            ticks: {
              color: '#EAB308',
              font: { size: 11 },
            },
            grid: {
              drawOnChartArea: false,
            },
            title: {
              display: true,
              text: 'XP Generado',
              color: '#EAB308',
              font: { size: 11 },
            },
          },
        },
      },
    };

    this.chart = new Chart(ctx, config);
  }
}

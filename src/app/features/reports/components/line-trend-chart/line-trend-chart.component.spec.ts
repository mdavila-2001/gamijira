import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChartData } from 'chart.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LineTrendChartComponent } from './line-trend-chart.component';

describe('LineTrendChartComponent', () => {
  let component: LineTrendChartComponent;
  let fixture: ComponentFixture<LineTrendChartComponent>;

  const mockData: ChartData<'line'> = {
    labels: ['29/10', '30/10'],
    datasets: [
      {
        label: 'Actividades Completadas',
        data: [4, 6],
        borderColor: '#10B981',
      },
      {
        label: 'XP Generado',
        data: [200, 300],
        borderColor: '#EAB308',
        yAxisID: 'y1',
      },
    ],
  };

  beforeEach(async () => {
    if (!globalThis.ResizeObserver) {
      globalThis.ResizeObserver = class {
        observe() {}
        unobserve() {}
        disconnect() {}
      } as unknown as typeof ResizeObserver;
    }

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
      return {
        canvas: this,
        clearRect: vi.fn(),
        fillRect: vi.fn(),
        getImageData: vi.fn(),
        putImageData: vi.fn(),
        createImageData: vi.fn(),
        setTransform: vi.fn(),
        resetTransform: vi.fn(),
        drawImage: vi.fn(),
        save: vi.fn(),
        fillText: vi.fn(),
        restore: vi.fn(),
        beginPath: vi.fn(),
        moveTo: vi.fn(),
        lineTo: vi.fn(),
        closePath: vi.fn(),
        stroke: vi.fn(),
        translate: vi.fn(),
        scale: vi.fn(),
        rotate: vi.fn(),
        arc: vi.fn(),
        fill: vi.fn(),
        measureText: vi.fn().mockReturnValue({ width: 0 }),
        transform: vi.fn(),
        rect: vi.fn(),
        clip: vi.fn(),
      } as unknown as CanvasRenderingContext2D;
    });

    await TestBed.configureTestingModule({
      imports: [LineTrendChartComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(LineTrendChartComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('Given active Chart instance, When fixture is destroyed, Then chart destroy() is called once', () => {
    component.data = mockData;
    fixture.detectChanges();

    expect(component.chart).toBeDefined();
    const destroySpy = vi.spyOn(component.chart!, 'destroy');

    fixture.destroy();

    expect(destroySpy).toHaveBeenCalledTimes(1);
    expect(component.chart).toBeUndefined();
  });

  it('Given existing Chart, When data input changes, Then chart data is updated with update(none)', () => {
    component.data = mockData;
    fixture.detectChanges();

    const chartInstance = component.chart;
    expect(chartInstance).toBeDefined();
    const updateSpy = vi.spyOn(chartInstance!, 'update');

    const updatedData: ChartData<'line'> = {
      labels: ['29/10', '30/10', '31/10'],
      datasets: [
        {
          label: 'Actividades Completadas',
          data: [4, 6, 8],
          borderColor: '#10B981',
        },
      ],
    };

    component.data = updatedData;
    component.ngOnChanges({
      data: {
        currentValue: updatedData,
        previousValue: mockData,
        firstChange: false,
        isFirstChange: () => false,
      },
    });

    expect(updateSpy).toHaveBeenCalledWith('none');
    expect(component.chart).toBe(chartInstance);
  });
});

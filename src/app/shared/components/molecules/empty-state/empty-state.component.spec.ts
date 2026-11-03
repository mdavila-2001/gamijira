import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { EmptyStateComponent } from './empty-state.component';

describe('EmptyStateComponent', () => {
  let component: EmptyStateComponent;
  let fixture: ComponentFixture<EmptyStateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyStateComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EmptyStateComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Sin elementos');
    fixture.componentRef.setInput('description', 'No se encontraron resultados');
    fixture.componentRef.setInput('actionLabel', 'Crear');
    fixture.detectChanges();
  });

  it('Given action button present, When clicked, Then actionClick is emitted', () => {
    let clicked = false;
    component.actionClick.subscribe(() => (clicked = true));

    const btn: HTMLElement = fixture.nativeElement.querySelector('app-button button');
    btn.click();

    expect(clicked).toBe(true);
  });
});


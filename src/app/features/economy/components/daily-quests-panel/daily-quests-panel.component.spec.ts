import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { QuestView } from '../../../../core/models/rewards.model';
import { DailyQuestsPanelComponent } from './daily-quests-panel.component';

describe('DailyQuestsPanelComponent', () => {
  const quest = (over: Partial<QuestView> = {}): QuestView => ({
    code: 'FIRST_TASK', title: 'Completa tu primera tarea', current: 0, target: 1,
    coins: 15, done: false, claimed: false, claimable: false, ...over,
  });
  function render(quests: QuestView[]): ComponentFixture<DailyQuestsPanelComponent> {
    const fixture = TestBed.configureTestingModule({ imports: [DailyQuestsPanelComponent] }).createComponent(DailyQuestsPanelComponent);
    fixture.componentRef.setInput('quests', quests);
    fixture.detectChanges();
    return fixture;
  }
  const el = (f: ComponentFixture<DailyQuestsPanelComponent>): HTMLElement => f.nativeElement as HTMLElement;

  it('sin misiones no pinta el panel', () => {
    expect(el(render([])).querySelector('[data-testid="quests-panel"]')).toBeNull();
  });
  it('una fila por misión con su progreso', () => {
    const f = render([quest({ current: 1, target: 3, code: 'THREE_TASKS', title: 'Completa 3 tareas' }), quest()]);
    expect(el(f).querySelectorAll('li')).toHaveLength(2);
    expect(el(f).textContent).toContain('1 / 3');
  });
  it('una misión cumplida ofrece reclamar y emite su código', () => {
    const f = render([quest({ done: true, claimable: true, current: 1 })]);
    let code: string | null = null;
    f.componentInstance.claim.subscribe((c) => (code = c));
    el(f).querySelector<HTMLButtonElement>('button')?.click();
    expect(code).toBe('FIRST_TASK');
    expect(el(f).textContent).toContain('Reclamar 15');
  });
  it('una reclamada muestra "Reclamada" y no tiene botón', () => {
    const f = render([quest({ done: true, claimed: true, current: 1 })]);
    expect(el(f).textContent).toContain('Reclamada');
    expect(el(f).querySelector('button')).toBeNull();
  });
});

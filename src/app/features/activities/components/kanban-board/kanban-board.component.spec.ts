import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { ActivityItem, LogStatus } from '../../../../core/models/activity.model';
import { KanbanBoardComponent, KanbanMoveEvent } from './kanban-board.component';

function activity(id: string, status: LogStatus, extra: Partial<ActivityItem> = {}): ActivityItem {
  return {
    activityId: id,
    projectId: 'p1',
    title: `Tarea ${id}`,
    activityType: 'ONCE',
    xpReward: 50,
    executionDate: '2026-11-17',
    status,
    xpEarned: 0,
    ...extra,
  };
}

function setup(activities: ActivityItem[], canMove?: (a: ActivityItem) => boolean) {
  const fixture = TestBed.createComponent(KanbanBoardComponent);
  fixture.componentRef.setInput('activities', activities);
  if (canMove) fixture.componentRef.setInput('canMove', canMove);
  const moves: KanbanMoveEvent[] = [];
  fixture.componentInstance.move.subscribe((m) => moves.push(m));
  fixture.detectChanges();
  return { fixture, comp: fixture.componentInstance, moves };
}

describe('KanbanBoardComponent', () => {
  it('groups cards into their status column', () => {
    const { comp } = setup([
      activity('a', 'PENDING'),
      activity('b', 'IN_PROGRESS'),
      activity('c', 'IN_REVIEW'),
      activity('d', 'COMPLETED'),
      activity('e', 'SKIPPED'),
    ]);
    expect(comp.byColumn().get('PENDING')?.map((a) => a.activityId)).toEqual(['a', 'e']);
    expect(comp.byColumn().get('IN_REVIEW')?.length).toBe(1);
  });

  it('emits a move when a card is dropped on another column', () => {
    const { comp, moves } = setup([activity('a', 'PENDING')]);
    const dragStart = { dataTransfer: { setData: vi.fn() }, preventDefault: vi.fn() } as unknown as DragEvent;
    comp.onDragStart(dragStart, comp.activities()[0]);
    comp.onDrop({ preventDefault: vi.fn() } as unknown as DragEvent, 'IN_REVIEW');
    expect(moves).toEqual([{ activity: comp.activities()[0], target: 'IN_REVIEW' }]);
    expect(comp.draggingId()).toBeNull();
  });

  it('does not emit when dropping on the same column', () => {
    const { comp, moves } = setup([activity('a', 'PENDING')]);
    comp.requestMove(comp.activities()[0], 'PENDING');
    expect(moves).toEqual([]);
  });

  it('locks completed cards and cards the user cannot move', () => {
    const { comp, moves } = setup(
      [activity('a', 'COMPLETED'), activity('b', 'PENDING', { assignedTo: 'other' })],
      (a) => !a.assignedTo
    );
    comp.requestMove(comp.activities()[0], 'PENDING');
    comp.requestMove(comp.activities()[1], 'IN_PROGRESS');
    expect(moves).toEqual([]);
  });

  it('locks cards with a request in flight', () => {
    const { fixture, comp, moves } = setup([activity('a', 'PENDING')]);
    fixture.componentRef.setInput('busyIds', ['a']);
    comp.requestMove(comp.activities()[0], 'IN_PROGRESS');
    expect(moves).toEqual([]);
  });

  it('renders four columns', () => {
    const { fixture } = setup([activity('a', 'PENDING')]);
    expect(fixture.nativeElement.querySelectorAll('.column').length).toBe(4);
  });

  it('emits edit when canEdit is true and card edit button is clicked', () => {
    const item = activity('a', 'PENDING');
    const { fixture } = setup([item]);
    const edits: ActivityItem[] = [];
    fixture.componentInstance.edit.subscribe((a) => edits.push(a));

    expect(fixture.nativeElement.querySelector('[data-testid="kanban-edit-activity"]')).toBeNull();

    fixture.componentRef.setInput('canEdit', true);
    fixture.detectChanges();

    const btn = fixture.nativeElement.querySelector(
      '[data-testid="kanban-edit-activity"]'
    ) as HTMLButtonElement;
    expect(btn).not.toBeNull();
    btn.click();

    expect(edits).toEqual([item]);
  });
});

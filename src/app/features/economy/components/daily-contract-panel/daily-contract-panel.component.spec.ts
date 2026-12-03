import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ContractToday, ContractView } from '../../../../core/models/contract.model';
import { DailyContractPanelComponent } from './daily-contract-panel.component';

const contract = (over: Partial<ContractView> = {}): ContractView => ({
  id: 'c1', stakeCoins: 40, payoutCoins: 60, targetCompletions: 3, progress: 0, status: 'ACTIVE', claimable: false, ...over,
});
const today = (c: ContractView | null): ContractToday => ({
  contract: c, targetCompletions: 3, stakes: [{ stakeCoins: 40, payoutCoins: 60 }, { stakeCoins: 80, payoutCoins: 120 }],
});

describe('DailyContractPanelComponent', () => {
  function render(t: ContractToday | null, opts: Partial<{ coinBalance: number; confirmingStake: number | null }> = {}): ComponentFixture<DailyContractPanelComponent> {
    const f = TestBed.configureTestingModule({ imports: [DailyContractPanelComponent] }).createComponent(DailyContractPanelComponent);
    f.componentRef.setInput('today', t);
    f.componentRef.setInput('coinBalance', opts.coinBalance ?? 200);
    f.componentRef.setInput('confirmingStake', opts.confirmingStake ?? null);
    f.detectChanges();
    return f;
  }
  const el = (f: ComponentFixture<DailyContractPanelComponent>) => f.nativeElement as HTMLElement;
  const text = (f: ComponentFixture<DailyContractPanelComponent>, id: string) => el(f).querySelector(`[data-testid="${id}"]`)?.textContent?.replace(/\s+/g, ' ').trim();

  it('sin datos todavía no pinta nada', () => {
    expect(el(render(null)).querySelector('[data-testid="contract-panel"]')).toBeNull();
  });
  it('sin pacto ofrece las dos apuestas fijas y explica el pago', () => {
    const f = render(today(null));
    expect(el(f).textContent).toContain('1,5 veces');
    expect(text(f, 'contract-stake-40')).toContain('Apostar 40 monedas');
    expect(text(f, 'contract-stake-80')).toContain('Apostar 80 monedas');
  });
  it('elegir una apuesta emite ask; la otra se deshabilita si no alcanza el saldo', () => {
    const f = render(today(null), { coinBalance: 50 });
    let asked: number | null = null;
    f.componentInstance.ask.subscribe((v) => (asked = v));
    el(f).querySelector<HTMLButtonElement>('[data-testid="contract-stake-40"] button')?.click();
    expect(asked).toBe(40);
    expect(el(f).querySelector<HTMLButtonElement>('[data-testid="contract-stake-80"] button')?.disabled).toBe(true);
  });
  it('con menos de la apuesta mínima lo dice', () => {
    expect(text(render(today(null), { coinBalance: 10 }), 'contract-poor')).toContain('al menos 40');
  });
  it('confirmando muestra "Confirmar pacto · 40 monedas" y cancelar', () => {
    const f = render(today(null), { confirmingStake: 40 });
    let confirmed: number | null = null, cancelled = 0;
    f.componentInstance.confirm.subscribe((v) => (confirmed = v));
    f.componentInstance.cancel.subscribe(() => cancelled++);
    expect(text(f, 'contract-confirm')).toContain('Confirmar pacto · 40 monedas');
    el(f).querySelector<HTMLButtonElement>('[data-testid="contract-confirm"] button')?.click();
    [...el(f).querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.includes('Cancelar'))?.click();
    expect([confirmed, cancelled]).toEqual([40, 1]);
  });
  it('activo muestra el avance "2 / 3" en mono y la barra con scaleX', () => {
    const f = render(today(contract({ progress: 2 })));
    expect(text(f, 'contract-progress')).toBe('2 / 3');
    expect(el(f).querySelector('.fill')?.getAttribute('style')).toContain('scaleX(0.6666');
    expect(el(f).querySelector('[data-testid="contract-claim"]')).toBeNull();
  });
  it('cumplido ofrece "Reclamar 60 monedas" y emite claim', () => {
    const f = render(today(contract({ progress: 3, claimable: true })));
    let claimed = 0;
    f.componentInstance.claim.subscribe(() => claimed++);
    expect(text(f, 'contract-claim')).toContain('Reclamar 60 monedas');
    el(f).querySelector<HTMLButtonElement>('[data-testid="contract-claim"] button')?.click();
    expect(claimed).toBe(1);
  });
  it('ganado y vencido se dicen sin botones', () => {
    expect(text(render(today(contract({ status: 'WON' }))), 'contract-won')).toContain('cobraste 60 monedas');
    TestBed.resetTestingModule();
    const lost = render(today(contract({ status: 'LOST' })));
    expect(el(lost).textContent).toContain('venció');
    expect(el(lost).querySelector('button')).toBeNull();
  });
});

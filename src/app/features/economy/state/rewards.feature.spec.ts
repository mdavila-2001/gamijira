import { describe, expect, it } from 'vitest';
import { BossView, QuestView } from '../../../core/models/rewards.model';
import { ContractToday } from '../../../core/models/contract.model';
import { AuthActions } from '../../auth/state/auth.actions';
import { RewardsApiActions, RewardsPageActions } from './rewards.actions';
import { initialRewardsState, rewardsFeature, selectBossHpPercent, selectCanClaimContract, selectClaimableQuestCount } from './rewards.feature';

describe('rewardsFeature', () => {
  const reduce = rewardsFeature.reducer;
  const boss = (over: Partial<BossView> = {}): BossView => ({
    weekStart: '2026-11-30',
    weekEnd: '2026-12-06',
    maxHp: 10,
    hp: 4,
    defeated: false,
    claimed: false,
    claimable: false,
    chestCoins: 60,
    ...over,
  });
  const quest = (over: Partial<QuestView> = {}): QuestView => ({
    code: 'FIRST_TASK',
    title: 'Completa tu primera tarea',
    current: 1,
    target: 1,
    coins: 15,
    done: true,
    claimed: false,
    claimable: true,
    ...over,
  });

  it('arranca vacío', () => {
    expect(reduce(undefined, { type: '@@init' })).toEqual(initialRewardsState);
  });

  it('guarda el Boss solo si es del proyecto abierto', () => {
    let s = reduce(initialRewardsState, RewardsPageActions.loadBoss({ projectId: 'p1' }));
    s = reduce(s, RewardsApiActions.loadBossSuccess({ projectId: 'p1', boss: boss() }));
    expect(s.boss?.hp).toBe(4);

    const late = reduce(s, RewardsApiActions.loadBossSuccess({ projectId: 'otro', boss: boss({ hp: 1 }) }));
    expect(late.boss?.hp).toBe(4);
  });

  it('al abrir otro proyecto descarta el Boss anterior; al reabrir el mismo lo conserva', () => {
    let s = reduce(initialRewardsState, RewardsPageActions.loadBoss({ projectId: 'p1' }));
    s = reduce(s, RewardsApiActions.loadBossSuccess({ projectId: 'p1', boss: boss() }));

    expect(reduce(s, RewardsPageActions.loadBoss({ projectId: 'p1' })).boss).not.toBeNull();
    expect(reduce(s, RewardsPageActions.loadBoss({ projectId: 'p2' })).boss).toBeNull();
  });

  it('cobrar marca "claiming" y al terminar deja el cofre y la misión como reclamados', () => {
    let s = reduce(initialRewardsState, RewardsPageActions.loadBoss({ projectId: 'p1' }));
    s = reduce(s, RewardsApiActions.loadBossSuccess({ projectId: 'p1', boss: boss({ defeated: true, hp: 0, claimable: true }) }));
    s = reduce(s, RewardsApiActions.loadQuestsSuccess({ quests: [quest()] }));

    const claimingBoss = reduce(s, RewardsPageActions.claimBoss({ projectId: 'p1' }));
    expect(claimingBoss.claiming).toBe('boss');
    const doneBoss = reduce(claimingBoss, RewardsApiActions.claimBossSuccess({ result: { coinsEarned: 60, coinBalance: 60 } }));
    expect(doneBoss).toMatchObject({ claiming: null, boss: { claimed: true, claimable: false } });

    const claimingQuest = reduce(s, RewardsPageActions.claimQuest({ code: 'FIRST_TASK' }));
    expect(claimingQuest.claiming).toBe('FIRST_TASK');
    const doneQuest = reduce(claimingQuest, RewardsApiActions.claimQuestSuccess({ code: 'FIRST_TASK', result: { coinsEarned: 15, coinBalance: 15 } }));
    expect(doneQuest.quests[0]).toMatchObject({ claimed: true, claimable: false });
    expect(doneQuest.claiming).toBeNull();
  });

  it('un fallo libera el bloqueo y guarda el mensaje; descartarlo lo limpia', () => {
    let s = reduce(initialRewardsState, RewardsPageActions.claimBoss({ projectId: 'p1' }));
    s = reduce(s, RewardsApiActions.claimFailure({ error: 'Ya reclamaste' }));
    expect(s).toMatchObject({ claiming: null, error: 'Ya reclamaste' });
    expect(reduce(s, RewardsPageActions.dismissError()).error).toBeNull();
  });

  it('cerrar sesión limpia todo', () => {
    const s = reduce({ ...initialRewardsState, quests: [quest()], error: 'x' }, AuthActions.logout());
    expect(s).toEqual(initialRewardsState);
  });

  it('selectBossHpPercent: vida restante redondeada, 0 sin Boss o sin tareas', () => {
    expect(selectBossHpPercent.projector(boss({ maxHp: 3, hp: 1 }))).toBe(33);
    expect(selectBossHpPercent.projector(boss({ maxHp: 0, hp: 0 }))).toBe(0);
    expect(selectBossHpPercent.projector(null)).toBe(0);
  });

  it('selectClaimableQuestCount cuenta solo las listas para cobrar', () => {
    expect(selectClaimableQuestCount.projector([quest(), quest({ claimable: false }), quest({ claimable: true })])).toBe(2);
  });

  describe('pacto de enfoque', () => {
    const today = (over: Partial<ContractToday['contract'] & object> | null = null): ContractToday => ({
      targetCompletions: 3,
      stakes: [{ stakeCoins: 40, payoutCoins: 60 }],
      contract: over === null ? null : { id: 'c', stakeCoins: 40, payoutCoins: 60, targetCompletions: 3, progress: 3, status: 'ACTIVE', claimable: true, ...over },
    });

    it('guarda el pacto de hoy; pedir una apuesta espera la confirmación y se puede cancelar', () => {
      let s = reduce(initialRewardsState, RewardsApiActions.loadContractSuccess({ today: today() }));
      expect(s.contractToday?.contract).toBeNull();
      s = reduce(s, RewardsPageActions.askContract({ stakeCoins: 40 }));
      expect(s.confirmingStake).toBe(40);
      expect(reduce(s, RewardsPageActions.cancelContract()).confirmingStake).toBeNull();
    });
    it('confirmar bloquea y al sellar guarda el pacto y limpia la confirmación', () => {
      let s = reduce(reduce(initialRewardsState, RewardsApiActions.loadContractSuccess({ today: today() })), RewardsPageActions.askContract({ stakeCoins: 40 }));
      s = reduce(s, RewardsPageActions.confirmContract({ stakeCoins: 40 }));
      expect(s.claiming).toBe('contract');
      const sealed = today({ progress: 0, claimable: false }).contract!;
      s = reduce(s, RewardsApiActions.createContractSuccess({ contract: sealed, coinBalance: 60 }));
      expect(s).toMatchObject({ claiming: null, confirmingStake: null, contractToday: { contract: { id: 'c', progress: 0 } } });
    });
    it('reclamar marca el pacto como ganado y ya no es reclamable', () => {
      let s = reduce(initialRewardsState, RewardsApiActions.loadContractSuccess({ today: today({}) }));
      expect(selectCanClaimContract({ rewards: s })).toBe(true);
      s = reduce(reduce(s, RewardsPageActions.claimContract()), RewardsApiActions.claimContractSuccess({ result: { coinsEarned: 60, coinBalance: 120 } }));
      expect(s.contractToday?.contract).toMatchObject({ status: 'WON', claimable: false });
      expect(selectCanClaimContract({ rewards: s })).toBe(false);
    });
    it('un rechazo (409) libera el bloqueo y la confirmación', () => {
      const s = reduce(reduce(initialRewardsState, RewardsPageActions.askContract({ stakeCoins: 40 })), RewardsApiActions.claimFailure({ error: 'Ya tienes un pacto para hoy. Mañana puedes sellar otro.' }));
      expect(s).toMatchObject({ claiming: null, confirmingStake: null, error: 'Ya tienes un pacto para hoy. Mañana puedes sellar otro.' });
    });
    it('selectCanClaimContract es falso sin datos o sin pacto', () => {
      expect(selectCanClaimContract({ rewards: initialRewardsState })).toBe(false);
      expect(selectCanClaimContract({ rewards: { ...initialRewardsState, contractToday: today() } })).toBe(false);
    });
  });
});

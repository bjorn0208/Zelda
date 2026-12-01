// ============================================================
// SURVIVAL skeleton: estilo The Walking Dead.
// Honesto: não reescreve Zelda inteiro; aditivo.
// ============================================================

export const SURVIVAL = true;

export interface SurvivalStats {
  hp: number; maxHp: number;
  hunger: number; maxHunger: number;   // 0 = starving
  thirst: number; maxThirst: number;   // 0 = dehydrated
  stamina: number; maxStamina: number; // sprint/attack
  infection: number;                    // 0..100, bitten/scratched
  noise: number;                        // atrai zombies
}

export type ZombieKind = 'walker' | 'runner' | 'tank' | 'screamer';

export interface SurvivalLoot {
  id: string;
  name: string;
  kind: 'food' | 'water' | 'medkit' | 'ammo' | 'bandage' | 'antibiotics' | 'weapon' | 'material';
  amount: number;
}

export function createSurvivalStats(): SurvivalStats {
  return { hp: 100, maxHp: 100, hunger: 100, maxHunger: 100, thirst: 100, maxThirst: 100, stamina: 100, maxStamina: 100, infection: 0, noise: 0 };
}

// passagem do tempo: reduz hunger/thirst, dano se vazio, infecção avança
export function tickSurvival(s: SurvivalStats, dt = 1): SurvivalStats {
  const n = { ...s };
  n.hunger = Math.max(0, n.hunger - 0.02 * dt);
  n.thirst = Math.max(0, n.thirst - 0.03 * dt);
  n.stamina = Math.min(n.maxStamina, n.stamina + 0.2 * dt);
  if (n.hunger <= 0) n.hp -= 0.05 * dt;
  if (n.thirst <= 0) n.hp -= 0.08 * dt;
  if (n.infection > 0) {
    n.infection = Math.min(100, n.infection + 0.01 * dt);
    if (n.infection >= 100) n.hp -= 0.1 * dt;
  }
  n.noise = Math.max(0, n.noise - 0.1 * dt);
  n.hp = Math.max(0, n.hp);
  return n;
}

export function makeNoise(s: SurvivalStats, amount: number): SurvivalStats { return { ...s, noise: s.noise + amount }; }
export function bite(s: SurvivalStats, amount = 15): SurvivalStats { return { ...s, infection: Math.min(100, s.infection + amount), noise: s.noise + 20 }; }
export function eat(s: SurvivalStats, amount = 20): SurvivalStats { return { ...s, hunger: Math.min(s.maxHunger, s.hunger + amount) }; }
export function drink(s: SurvivalStats, amount = 25): SurvivalStats { return { ...s, thirst: Math.min(s.maxThirst, s.thirst + amount) }; }
export function useMedkit(s: SurvivalStats, amount = 30): SurvivalStats { return { ...s, hp: Math.min(s.maxHp, s.hp + amount) }; }
export function useAntibiotics(s: SurvivalStats, amount = 25): SurvivalStats { return { ...s, infection: Math.max(0, s.infection - amount) }; }

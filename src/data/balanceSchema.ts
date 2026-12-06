import { z } from 'zod';
import rawBalance from './balance.json';

const UpgradeSchema = z.object({
  baseCost: z.number().positive(),
  costGrowth: z.number().gt(1),
  bonusPerLevel: z.number().nonnegative(),
});

export const BalanceSchema = z.object({
  startGold: z.number().nonnegative(),
  tickSeconds: z.number().positive(),
  autosaveSeconds: z.number().positive(),
  offline: z.object({
    maxHours: z.number().positive(),
    efficiency: z.number().min(0).max(1),
    minSecondsToReport: z.number().nonnegative(),
  }),
  product: z.object({
    baseUnitPrice: z.number().positive(),
    unitsPerWorkerPerSecond: z.number().positive(),
    unitsPerTap: z.number().positive(),
  }),
  price: z.object({
    minLevel: z.number().int().positive(),
    maxLevel: z.number().int().positive(),
    startLevel: z.number().int().positive(),
    priceStepPerLevel: z.number().nonnegative(),
    demandDropPerLevel: z.number().min(0).max(1),
    minDemand: z.number().min(0).max(1),
  }),
  workers: z.object({
    start: z.number().int().nonnegative(),
    max: z.number().int().positive(),
    baseHireCost: z.number().positive(),
    hireCostGrowth: z.number().gt(1),
  }),
  upgrades: z.object({ equipment: UpgradeSchema, marketing: UpgradeSchema }),
  stageGoal: z.object({ totalEarned: z.number().positive() }),
});

export type Balance = z.infer<typeof BalanceSchema>;

/** Validated default balance table. Throws at startup if the JSON is malformed. */
export const defaultBalance: Balance = BalanceSchema.parse(rawBalance);

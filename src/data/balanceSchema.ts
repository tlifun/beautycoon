import { z } from 'zod';
import rawBalance from './balance.json';

const UpgradeSchema = z.object({
  baseCost: z.number().positive(),
  costGrowth: z.number().gt(1),
  bonusPerLevel: z.number().nonnegative(),
});

/** Ingredient kinds gathered by tapping in chapter 1. */
export const IngredientSchema = z.enum(['petal', 'aloe', 'herb']);

const RecipeSchema = z.object({
  id: z.string().min(1),
  /** How many of each ingredient one batch consumes. */
  inputs: z.partialRecord(IngredientSchema, z.number().int().positive()),
  /** Gold value of one unit at price level 1 and normal quality. */
  unitValue: z.number().positive(),
});

const GradeSchema = z.object({
  /** Distance from the gauge centre (0..0.5) that still earns this grade. */
  halfWidth: z.number().min(0).max(0.5),
  multiplier: z.number().positive(),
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
  product: z.object({ unitsSoldPerWorkerPerSecond: z.number().positive() }),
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
  gather: z.object({
    perTap: z.number().int().positive(),
    maxNodes: z.number().int().positive(),
    respawnSeconds: z.number().positive(),
    carryCap: z.number().int().positive(),
    /** Relative chance of each kind when a new sprout appears. */
    weights: z.record(IngredientSchema, z.number().nonnegative()),
  }),
  recipes: z.array(RecipeSchema).min(1),
  press: z.object({
    unitsPerBatch: z.number().int().positive(),
    needlePeriodSeconds: z.number().positive(),
    perfect: GradeSchema,
    good: GradeSchema,
    missMultiplier: z.number().positive(),
  }),
  autoPress: z.object({ cost: z.number().positive(), intervalSeconds: z.number().positive() }),
  chapter: z.object({ gatherGoal: z.number().int().positive() }),
  stageGoal: z.object({ totalEarned: z.number().positive() }),
});

export type Balance = z.infer<typeof BalanceSchema>;
export type Recipe = z.infer<typeof RecipeSchema>;

/** Validated default balance table. Throws at startup if the JSON is malformed. */
export const defaultBalance: Balance = BalanceSchema.parse(rawBalance);

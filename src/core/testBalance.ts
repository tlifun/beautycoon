import { defaultBalance, type Balance } from '../data/balanceSchema';

/** Copy of the real balance table so tests can tweak values without side effects. */
export function testBalance(): Balance {
  return structuredClone(defaultBalance);
}

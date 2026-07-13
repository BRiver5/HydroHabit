// Unit handling. Everything is stored internally in milliliters (ml); the
// units toggle only affects how values are displayed and how custom input is
// interpreted.

export type Units = 'ml' | 'oz';

const ML_PER_OZ = 29.5735;

export function mlToOz(ml: number): number {
  return ml / ML_PER_OZ;
}

export function ozToMl(oz: number): number {
  return oz * ML_PER_OZ;
}

/** Convert an internal ml value into the number shown for the given unit. */
export function toDisplayNumber(ml: number, units: Units): number {
  if (units === 'oz') {
    return Math.round(mlToOz(ml) * 10) / 10; // 1 decimal for oz
  }
  return Math.round(ml);
}

/** Convert a user-entered number (in the current unit) back to internal ml. */
export function fromDisplayNumber(value: number, units: Units): number {
  if (units === 'oz') {
    return Math.round(ozToMl(value));
  }
  return Math.round(value);
}

export function unitLabel(units: Units): string {
  return units === 'oz' ? 'oz' : 'ml';
}

/** Formatted "<value> <unit>" string for a stored ml amount. */
export function formatAmount(ml: number, units: Units): string {
  return `${toDisplayNumber(ml, units)} ${unitLabel(units)}`;
}

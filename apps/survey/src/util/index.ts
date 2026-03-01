export * from './flag-prompt';
export * from './meal-food';

export function filter<T>(data: T[], predicate: (item: T) => boolean): T[] {
  const len = data.length;
  const result: T[] = [];
  let resultIdx = 0;

  for (let i = 0; i < len; i++) {
    const item = data[i];
    if (predicate(item)) {
      result[resultIdx++] = item;
    }
  }
  return result;
}

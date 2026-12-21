/**
 * The charts' names in „Alle Pläne“, as they stand on the sheets – told apart where several carry the same heading
 * (every new chart starts as „Mein Tag“): the first keeps it, the next ones are „Mein Tag (2)“, „Mein Tag (3)“.
 */
export function toldApart(names: readonly string[]): string[] {
  const taken = new Set(names);
  const seen = new Set<string>();
  return names.map((name) => {
    if (!seen.has(name)) {
      seen.add(name);
      return name;
    }
    // A number someone typed as a heading is skipped, so no two names are ever the same.
    let n = 2;
    while (taken.has(`${name} (${n})`)) n++;
    const own = `${name} (${n})`;
    taken.add(own);
    return own;
  });
}

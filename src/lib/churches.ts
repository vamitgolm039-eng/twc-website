// "Churches in the house": groups the church names people typed when registering.

const NOT_A_CHURCH = new Set(["", "none", "nil", "na", "n a", "no", "nothing", "not yet", "no church", "non", "null", "nan", "self"]);
const churchKey = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim().replace(/^the /, "");

/**
 * Counts distinct churches. A name is only listed once two or more people typed it,
 * so one person's typo or joke never appears on the website.
 */
export function groupChurches(list: string[]): { total: number; named: { name: string; count: number }[] } {
  const groups = new Map<string, { count: number; spellings: Map<string, number> }>();
  for (const church of list) {
    const key = churchKey(church);
    if (key.length < 3 || NOT_A_CHURCH.has(key)) continue;
    const g = groups.get(key) ?? { count: 0, spellings: new Map<string, number>() };
    g.count++;
    const shown = church.trim().replace(/\s+/g, " ").slice(0, 60);
    g.spellings.set(shown, (g.spellings.get(shown) ?? 0) + 1);
    groups.set(key, g);
  }
  const named = [...groups.values()]
    .filter((g) => g.count >= 2)
    .map((g) => ({ name: [...g.spellings.entries()].sort((a, b) => b[1] - a[1] || Number(/^[A-Z]/.test(b[0])) - Number(/^[A-Z]/.test(a[0])))[0][0], count: g.count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, 60);
  return { total: groups.size, named };
}

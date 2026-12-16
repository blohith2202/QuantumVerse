/** bank/index.js - collects every beginner-*.js, medium-*.js and hard-*.js file automatically. */
const mods = import.meta.glob(['./beginner-*.js', './medium-*.js', './hard-*.js'], { eager: true });

const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };

const bank = { beginner: [], medium: [], hard: [] };
const seen = new Set();

for (const [path, m] of Object.entries(mods)) {
  const level = path.split('/').pop().split('-')[0];
  for (const it of m.default || []) {
    const ok = it && it.q && it.correct && it.why && Array.isArray(it.wrong) && it.wrong.length === 3
      && new Set([it.correct, ...it.wrong]).size === 4;
    if (!ok) { console.warn('[exam] invalid question skipped in', path, it && it.q); continue; }
    if (seen.has(level + it.q)) { console.warn('[exam] duplicate skipped:', it.q); continue; }
    seen.add(level + it.q);
    bank[level].push({ ...it, id: level[0] + hash(it.q) });
  }
}
export default bank;
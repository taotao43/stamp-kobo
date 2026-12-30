// GitHub Actionsが毎朝3時ごろに動かす。Wikipediaの閲覧数を集めて data.json に書く
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const dir = path.dirname(fileURLToPath(import.meta.url)), read = f => fs.readFileSync(path.join(dir, f), 'utf8'), UA = `stamp-kobo/1.0 (https://github.com/${process.env.GITHUB_REPOSITORY || 'local'})`;
const ctx = { console, Math, Date, JSON, URLSearchParams, AbortSignal, window: {}, document: {}, FileReader: class {}, fetch: (u, o = {}) => fetch(u, { ...o, headers: { 'User-Agent': UA, 'Api-User-Agent': UA } }) }; vm.createContext(ctx);
vm.runInContext(['engine.js', 'gen.js', 'auto.js'].map(read).join('\n') + '\n;this.Auto = Auto;', ctx);
const now = new Date(Date.now() + 9 * 36e5), day = now.toISOString().slice(0, 10); let out;
for (let i = 1; ; i++) try { out = await ctx.Auto.run(new Date(day + 'T03:00:00')); break; } catch (e) { console.error(`${i}回目: ${e.message}`); if (i > 4) process.exit(1); await new Promise(r => setTimeout(r, i * 30000)); }
fs.writeFileSync(path.join(dir, 'data.json'), JSON.stringify({ day, at: Date.now(), ...out })); console.log(day, out.summary);

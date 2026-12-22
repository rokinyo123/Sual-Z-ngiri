// pagesData.ts -> tools/pages.json (used by the sound mixer)
import { build } from 'esbuild'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const R = path.dirname(path.dirname(fileURLToPath(import.meta.url))); const o = path.join(R, 'tools', '_p.mjs');
await build({ entryPoints: [path.join(R, 'src/pagesData.ts')], bundle: true, format: 'esm', outfile: o, logLevel: 'error' });
const m = await import(pathToFileURL(o)); fs.writeFileSync(path.join(R, 'tools/pages.json'), JSON.stringify(m.PAGES)); fs.unlinkSync(o); console.log(m.PAGES.length);

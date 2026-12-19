import { build } from 'esbuild';
import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';

// Only emit the static entry and its browser dependencies. Never copy .next,
// public/, environment files or a directory containing old deployment output.
const out = 'dist/simulation';
const result = await build({
  entryPoints: ['demo/dashboard.tsx'],
  outfile: out + '/dashboard.js',
  platform: 'browser',
  bundle: true,
  jsx: 'automatic',
  minify: true,
  metafile: true,
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' },
});
for (const path of Object.keys(result.metafile.inputs)) {
  if (!/^(node_modules\/|demo\/|src\/(lib\/(simulation|types|fusion)\.ts$|lib\/ml\/|components\/(brand|node-card|ml-panel|live-telemetry)\.tsx$|app\/globals\.css$))/.test(path)) {
    throw new Error('Unexpected dependency in public demo: ' + path);
  }
}
await mkdir(out, { recursive: true });
const files = new Set(['index.html', 'dashboard.css', 'dashboard.js']);
for (const entry of await readdir(out, { withFileTypes: true })) {
  if (!entry.isFile() || !files.has(entry.name)) throw new Error('Unexpected deployment file: ' + entry.name);
}
for (const file of result.outputFiles) {
  if (!files.has(basename(file.path))) throw new Error('Unexpected build output: ' + file.path);
  await writeFile(file.path, file.contents);
}
await copyFile('demo/index.html', out + '/index.html');
console.log('Static simulation built in ' + out);

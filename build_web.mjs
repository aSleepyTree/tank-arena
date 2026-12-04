import { cp, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.argv[2] ? resolve(process.argv[2]) : resolve(root, 'dist', 'tank-trouble');
const publicFiles = ['index.html', 'web', 'engines', 'bots', 'bots_manifest.json', 'media', 'LICENSE'];

await mkdir(output, { recursive: true });
for (const name of publicFiles) {
  await cp(resolve(root, name), resolve(output, name), { recursive: true });
}
console.log(`Browser build: ${output}`);

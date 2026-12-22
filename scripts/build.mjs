// dist/: ESM and types from tsc, the token and type stylesheets as they are, one compiled
// stylesheet for apps without Tailwind, and every font file beside a fonts.css that names them.
import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => join(root, ...p);
const run = (bin, ...args) =>
  execFileSync(at('node_modules', '.bin', bin), args, { cwd: root, stdio: ['ignore', 'inherit', 'inherit'] });

rmSync(at('dist'), { recursive: true, force: true });
run('tsc', '-p', 'tsconfig.build.json');

mkdirSync(at('dist/theme'), { recursive: true });
for (const f of ['tokens.css', 'type.css', 'tailwind.css']) {
  copyFileSync(at('src/theme', f), at('dist/theme', f));
}

// Fonts: the Geist files, plus Inter's from fontsource, so the package needs no font dependency.
cpSync(at('src/theme/fonts'), at('dist/fonts'), { recursive: true });
const inter = dirname(createRequire(import.meta.url).resolve('@fontsource-variable/inter/package.json'));
const interCss = readFileSync(join(inter, 'index.css'), 'utf8').replace(
  /url\((['"]?)\.\/files\/([^)'"]+)\1\)/g,
  (_, _q, name) => {
    copyFileSync(join(inter, 'files', name), at('dist/fonts', name));
    return `url("./fonts/${name}")`;
  },
);
const geist = readFileSync(at('src/theme/fonts.css'), 'utf8').replace(/@import [^;]+;\n/, '');
const fonts = `${interCss}\n${geist}`;
writeFileSync(at('dist/fonts.css'), fonts);

run('tailwindcss', '-i', 'src/theme/styles.css', '-o', 'dist/styles.css', '--minify');
writeFileSync(at('dist/styles.css'), `${fonts}\n${readFileSync(at('dist/styles.css'), 'utf8')}`);

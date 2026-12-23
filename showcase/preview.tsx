// One chapter alone: /preview.html?chapter=<file name in chapters/>.
import './showcase.css';
import { createRoot } from 'react-dom/client';
import { ThemeSync } from '../src/theme/theme.ts';
import { type Chapter, ChapterView } from './chapter.tsx';

const files = import.meta.glob<{ chapter: Chapter }>('./chapters/*.tsx');
const name = new URLSearchParams(location.search).get('chapter') ?? '';
const load = Object.entries(files).find(([path]) => path === `./chapters/${name}.tsx`)?.[1];
if (load === undefined) throw new Error(`No chapter "${name}"`);
const { chapter } = await load();

createRoot(document.getElementById('root') as HTMLElement).render(
  <main className="mx-auto max-w-[900px] p-6 max-sm:p-4">
    <ThemeSync />
    <ChapterView chapter={chapter} />
  </main>,
);

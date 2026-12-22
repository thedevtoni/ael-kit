import type { ReactNode } from 'react';
import { RuledHeading } from '../src/layout/layout.tsx';

export interface Specimen {
  id: string;
  title: string;
  derived?: boolean;
  view: () => ReactNode;
}
export interface Chapter {
  id: string;
  title: string;
  layer?: 'intent' | 'architecture' | 'behavior' | 'reasoning';
  /** Set in the document's reading scope, as AEL sets its entity pages. */
  reading?: boolean;
  specimens: Specimen[];
}

export function ChapterView({ chapter }: { chapter: Chapter }) {
  return (
    <section id={chapter.id} className="flex scroll-mt-4 flex-col gap-8">
      <RuledHeading title={chapter.title} layer={chapter.layer} />
      {chapter.specimens.map((s) => (
        <div key={s.id} id={`${chapter.id}.${s.id}`} className="flex scroll-mt-4 flex-col gap-3">
          <h3 className="t-mono-s">{s.title}</h3>
          <div className={chapter.reading ? 'reading' : undefined}>{s.view()}</div>
        </div>
      ))}
    </section>
  );
}

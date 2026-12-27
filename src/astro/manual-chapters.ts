import manualJson from '../data/manual.json'

export type ManualChapter = { slug: string; title: string; html: string }

// A language with a translated manual (bin/build-manual, scripts/port_content.py)
// shows it in place of the English one.
const translations = import.meta.glob<Array<ManualChapter>>(
  '@locale/manual.json',
  {
    import: 'default',
    eager: true,
  },
)

export const manualChapters: Array<ManualChapter> =
  Object.values(translations)[0] ?? manualJson

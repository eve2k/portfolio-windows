import { migrateNoteTemplate, noteTemplates } from '../data/notes';

const noteStorageKey = 'eve2k-notepad-v1';

function loadNotes(storage) {
  try {
    const saved = JSON.parse(storage.getItem(noteStorageKey));
    if (!Array.isArray(saved?.notes) || !Array.isArray(saved?.tabs)) throw new Error();
    const ids = new Set();
    const notes = saved.notes.filter(note => {
      if (typeof note?.id !== 'string' || typeof note.title !== 'string' || typeof note.text !== 'string' || ids.has(note.id)) return false;
      ids.add(note.id);
      return true;
    }).map(migrateNoteTemplate);
    for (const template of noteTemplates) {
      if (!ids.has(template.id)) notes.push(template);
    }
    const tabs = [...new Set(saved.tabs.filter(id => ids.has(id)))];
    return { notes, tabs, active: tabs.includes(saved.active) ? saved.active : tabs[0] ?? null };
  } catch {
    return { notes: noteTemplates, tabs: noteTemplates.map(note => note.id), active: noteTemplates[0].id };
  }
}

export function findMatches(text, query) {
  if (!query) return [];
  const matches = [];
  for (let index = text.indexOf(query); index !== -1; index = text.indexOf(query, index + query.length)) matches.push(index);
  return matches;
}

let currentNotebook;

export function readNotebook() {
  if (currentNotebook) return currentNotebook;
  try {
    return loadNotes(window.localStorage);
  } catch {
    return loadNotes(null);
  }
}

export function saveNotebook(book) {
  currentNotebook = book;
  try {
    localStorage.setItem(noteStorageKey, JSON.stringify(book));
    return true;
  } catch {
    return false;
  }
}

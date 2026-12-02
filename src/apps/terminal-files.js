import { terminalText } from '../data/terminal';
import { readNotebook } from './notepad-state';

export function virtualFiles(notes = readNotebook().notes) {
  const files = new Map([
    ['/bio.md', notes.find(note => note.id === 'intro')?.text ?? ''],
    ['/secret.txt', terminalText.secret],
  ]);
  for (const note of notes) {
    const slug = note.title.normalize('NFKD').replace(/\p{M}/gu, '')
      .toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'note';
    let path = '/notes/' + slug + '.md';
    for (let suffix = 2; files.has(path); suffix++) path = '/notes/' + slug + '-' + suffix + '.md';
    files.set(path, note.text);
  }
  return files;
}

export function resolvePath(directory, argument = '') {
  const parts = argument.startsWith('/') ? [] : directory.split('/').filter(Boolean);
  for (const part of argument.split('/')) {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
  }
  return '/' + parts.join('/');
}

export const isDirectory = path => path === '/' || path === '/notes';

export function listPath(path, files) {
  if (path === '/') return 'notes/  bio.md  secret.txt';
  if (path === '/notes') return [...files.keys()].filter(file => file.startsWith('/notes/')).map(file => file.slice('/notes/'.length)).join('\n');
  if (files.has(path)) return path.split('/').at(-1);
  return 'No such file or directory: ' + path;
}

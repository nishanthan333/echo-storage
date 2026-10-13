import { describe, it, expect } from 'vitest';
import { chatAt, chatLength, CHAR_MS, THINK_MS, WORD_MS } from './chat.js';

const q = 'Where is it?', a = 'In the second drawer';

describe('chatAt', () => {
  it('starts empty', () => {
    expect(chatAt(0, q, a)).toEqual({ question: '', answer: '', source: false, done: false });
  });
  it('types the question one letter at a time', () => {
    expect(chatAt(CHAR_MS * 5, q, a).question).toBe('Where');
    expect(chatAt(CHAR_MS * 5, q, a).answer).toBe('');
  });
  it('pauses, then shows the answer word by word', () => {
    const start = q.length * CHAR_MS + THINK_MS;
    expect(chatAt(start - 1, q, a).answer).toBe('');
    expect(chatAt(start, q, a).answer).toBe('In');
    expect(chatAt(start + WORD_MS * 2, q, a).answer).toBe('In the second');
    expect(chatAt(start + WORD_MS * 2, q, a).source).toBe(false);
  });
  it('ends with the whole exchange and the source', () => {
    expect(chatAt(chatLength(q, a), q, a)).toEqual({ question: q, answer: a, source: true, done: true });
  });
});

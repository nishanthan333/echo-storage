// The "Ask it" exchange plays like a chat: the question types out letter by letter, a short pause while it
// "thinks", then the answer appears word by word, then its source
export const CHAR_MS = 55, THINK_MS = 700, WORD_MS = 90, SOURCE_MS = 400;

const words = text => text.split(' ');

// ms since the scene started → how much of each part shows
export function chatAt(ms, question, answer) {
  const typed = Math.min(question.length, Math.max(0, Math.floor(ms / CHAR_MS)));
  const answerStart = question.length * CHAR_MS + THINK_MS;
  const shown = Math.min(words(answer).length, Math.max(0, Math.floor((ms - answerStart) / WORD_MS) + 1));
  const sourceAt = answerStart + words(answer).length * WORD_MS + SOURCE_MS;
  return {
    question: question.slice(0, typed),
    answer: ms < answerStart ? '' : words(answer).slice(0, shown).join(' '),
    source: ms >= sourceAt,
    done: ms >= sourceAt,
  };
}

// How long the whole exchange takes
export const chatLength = (question, answer) => question.length * CHAR_MS + THINK_MS + words(answer).length * WORD_MS + SOURCE_MS;

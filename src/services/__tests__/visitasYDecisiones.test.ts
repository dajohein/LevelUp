import { getLanguageInfo, getModule, getWordsForModule } from '../moduleService';

jest.mock('../logger');

const MODULE_ID = 'visitas-y-decisiones';
const WORD_COUNT = 30;
const PHRASE_COUNT = 14;

describe('es/visitas-y-decisiones module', () => {
  it('is registered in the Spanish language index, last, and loadable', () => {
    const ids = getLanguageInfo('es')?.modules.map(m => m.id) ?? [];
    expect(ids[ids.length - 1]).toBe(MODULE_ID);
    expect(getModule('es', MODULE_ID)?.id).toBe(MODULE_ID);
  });

  it('has 30 words followed by 7 questions and 7 answers', () => {
    const words = getWordsForModule('es', MODULE_ID);
    expect(words).toHaveLength(WORD_COUNT + PHRASE_COUNT);
    const phrases = words.slice(WORD_COUNT);
    expect(phrases.filter(w => w.category === 'preguntas turismo')).toHaveLength(7);
    expect(phrases.filter(w => w.category === 'respuestas turismo')).toHaveLength(7);
  });

  it('has sequential module-prefixed ids and unique terms and definitions', () => {
    const words = getWordsForModule('es', MODULE_ID);
    words.forEach((w, i) => expect(w.id).toBe(`${MODULE_ID}:${i + 1}`));
    expect(new Set(words.map(w => w.term)).size).toBe(words.length);
    // identical definitions make definition-to-term questions ambiguous
    expect(new Set(words.map(w => w.definition)).size).toBe(words.length);
  });

  it('has authored context with exactly one {BLANK} for every word', () => {
    for (const w of getWordsForModule('es', MODULE_ID).slice(0, WORD_COUNT)) {
      const ctx = w.context as { sentence: string; translation: string; sentenceWithBlank: string };
      expect(ctx.sentence).toBeTruthy();
      expect(ctx.translation).toBeTruthy();
      expect(ctx.sentenceWithBlank.split('{BLANK}')).toHaveLength(2);
    }
  });

  it('uses the same direction as the other Spanish modules', () => {
    for (const w of getWordsForModule('es', MODULE_ID)) {
      expect(w.direction).toBe('definition-to-term');
    }
  });
});

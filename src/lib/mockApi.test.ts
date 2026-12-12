import { describe, expect, it } from 'vitest';
import { route } from './mockApi';
import { jurisdictions } from './config';

describe('mock routing', () => {
  const j = jurisdictions.sanford;
  it('asks a clarifying question, then answers with 5 steps and 12 sources', () => {
    expect(route('I want to open a business', j).kind).toBe('clarify');
    const r = route('Retail shop', j);
    expect(r.kind === 'answer' && [r.answer.steps?.length, r.answer.sources?.length]).toEqual([5, 12]);
  });
  it('covers the edge cases', () => {
    expect(route('what is the weather', j).kind).toBe('scope');
    expect(route('dog licence', j).kind).toBe('notfound');
    expect(route('Apply for a building permit', j).kind).toBe('answer'); // a Figma starter prompt
    expect(route('show error', j)).toEqual({ kind: 'fail', fail: 'error' });
  });
});

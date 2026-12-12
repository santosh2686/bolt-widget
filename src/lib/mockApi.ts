// Mock of Bolt's streaming API. Swap `ask` for a fetch/SSE client that yields the same ApiEvents.
import type { Answer, ApiEvent, Jurisdiction } from '../types';
import { businessAnswer, businessTypes, fenceAnswer, fireAnswer, permitAnswer, notFoundAnswer, scopeAnswer, zoningAnswer } from './mockData';

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    const t = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => (clearTimeout(t), reject(new DOMException('Aborted', 'AbortError'))), { once: true });
  });

type Route =
  | { kind: 'clarify' }
  | { kind: 'answer' | 'notfound' | 'scope'; answer: Answer }
  | { kind: 'fail'; fail: 'error' | 'busy' };

export function route(q: string, j: Jurisdiction): Route {
  const s = q.toLowerCase();
  const type = businessTypes.find((b) => b.toLowerCase() === s.trim());
  if (type) return { kind: 'answer', answer: businessAnswer(j, type) };
  if (/\b(business|shop|store)\b/.test(s)) return { kind: 'clarify' };
  if (s.includes('error')) return { kind: 'fail', fail: 'error' };
  if (s.includes('busy')) return { kind: 'fail', fail: 'busy' };
  if (/fence/.test(s)) return { kind: 'answer', answer: fenceAnswer(j) };
  if (/permit/.test(s)) return { kind: 'answer', answer: permitAnswer(j) };
  if (/fire|inspect/.test(s)) return { kind: 'answer', answer: fireAnswer(j) };
  if (/zon(e|ed|ing)/.test(s)) return { kind: 'answer', answer: zoningAnswer(j) };
  if (/weather|joke|recipe|movie|stock|poem|cricket/.test(s)) return { kind: 'scope', answer: scopeAnswer(j) };
  return { kind: 'notfound', answer: notFoundAnswer(j) };
}

export async function* ask(q: string, j: Jurisdiction, signal: AbortSignal): AsyncGenerator<ApiEvent> {
  const r = route(q, j);
  await wait(r.kind === 'clarify' ? 900 : 2200 + Math.random() * 1200, signal); // "Looking through…"

  if (r.kind === 'clarify') {
    yield { type: 'clarify', question: 'What type of business are you opening?', options: businessTypes };
    return;
  }
  if (r.kind === 'fail') {
    yield { type: 'fail', kind: r.fail };
    return;
  }

  yield { type: 'start', kind: r.kind };
  const { summary, ...rest } = r.answer;
  for (const word of summary.split(/(?<= )/)) {
    await wait(35, signal);
    yield { type: 'summary', text: word };
  }
  // Remaining blocks arrive one at a time; steps arrive one step at a time.
  if (rest.intro) {
    await wait(250, signal);
    yield { type: 'patch', answer: { intro: rest.intro } };
  }
  for (let i = 1; i <= (rest.steps?.length ?? 0); i++) {
    await wait(300, signal);
    yield { type: 'patch', answer: { steps: rest.steps!.slice(0, i) } };
  }
  for (const key of ['paragraphs', 'links', 'contact', 'sources', 'followUps'] as const) {
    if (!rest[key]) continue;
    await wait(200, signal);
    yield { type: 'patch', answer: { [key]: rest[key] } };
  }
  yield { type: 'done' };
}

// Shared test data, built from the demo jurisdiction and mock answers.
import type { BotMsg, Chat, UserMsg } from '../types';
import { jurisdictions } from '../lib/config';
import { businessAnswer } from '../lib/mockData';

export const j = jurisdictions.sanford;
export const answer = businessAnswer(j, 'Retail shop'); // 5 steps, links, contact, 12 sources, follow-ups
export const TIME = new Date('2026-12-12T14:29:00').getTime();

export const bot = (p: Partial<BotMsg> = {}): BotMsg => ({ id: 'b1', role: 'bot', time: TIME, kind: 'answer', status: 'done', answer, ...p });
export const user = (text = 'Hello', id = 'u1'): UserMsg => ({ id, role: 'user', text, time: TIME });
export const chat = (p: Partial<Chat> = {}): Chat => ({ id: 'c1', title: 'Open a shop', updated: Date.now(), messages: [user('Open a shop')], ...p });

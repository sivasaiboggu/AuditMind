import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ChatMessage } from '@auditmind/shared-types';
import { INCOMPLETE_ANSWER, chatHistory, interruptChat } from './chat-stream';

function message(id: string, sender: 'user' | 'assistant', text: string): ChatMessage {
  return { id, sessionId: 's1', sender, message: text, createdAt: '2026-11-29' };
}

test('interrupt marks only the in-flight assistant answer', () => {
  const messages = [message('u1', 'user', 'Question?'), message('a1', 'assistant', 'Partial'), message('a2', 'assistant', 'Done')];
  const interrupted = interruptChat(messages, 'a1');
  assert.match(interrupted[1].message, /^\[Incomplete answer\] This response did not finish/);
  assert.equal(interrupted[0].message, 'Question?');
  assert.equal(interrupted[2].message, 'Done');
  assert.equal(messages[1].message, 'Partial', 'input is not mutated');
});

test('history drops interrupted and empty messages and maps roles', () => {
  const messages = [
    message('u1', 'user', 'What is the liability cap?'),
    message('a1', 'assistant', `${INCOMPLETE_ANSWER} cut off`),
    message('u2', 'user', ''),
    message('a2', 'assistant', 'The cap is the fees paid.'),
  ];
  assert.deepEqual(chatHistory(messages), [
    { role: 'user', content: 'What is the liability cap?' },
    { role: 'model', content: 'The cap is the fees paid.' },
  ]);
});

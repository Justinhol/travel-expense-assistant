import type { InteractiveData, SSECallbacks } from '../types';
import { findJSONPayload } from '../utils/parseResponse';

const API_BASE = '/api';

async function* parseSSEStream(
  body: ReadableStream<Uint8Array>
): AsyncGenerator<{ event: string; data: string }> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let currentEvent = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('event: ')) {
          currentEvent = line.slice(7).trim();
        } else if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') return;
          yield { event: currentEvent, data };
        } else if (line === '') {
          currentEvent = '';
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

function tryParseJSON(text: string): unknown | null {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function sendChatMessage(
  chatId: string,
  content: string,
  callbacks: SSECallbacks
): Promise<string> {
  const response = await fetch(`${API_BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chatId,
      messages: [{ role: 'user', content }],
      detail: true,
      stream: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`请求失败: ${response.status} ${err}`);
  }

  if (!response.body) {
    throw new Error('响应体为空');
  }

  let accumulatedText = '';
  let resolvedChatId = chatId;

  for await (const { event, data } of parseSSEStream(response.body)) {
    switch (event) {
      case 'answer':
      case 'fastAnswer': {
        const parsed = tryParseJSON(data);
        if (parsed && typeof parsed === 'object' && parsed !== null) {
          const obj = parsed as any;
          if (obj.id && !resolvedChatId) {
            resolvedChatId = obj.id;
          }
          const choice = obj.choices?.[0];
          if (choice?.delta?.content) {
            accumulatedText += choice.delta.content;
            callbacks.onText?.(accumulatedText);
          }
        }
        break;
      }
      case 'flowNodeStatus': {
        const parsed = tryParseJSON(data);
        if (parsed && typeof parsed === 'object' && parsed !== null) {
          const p = parsed as any;
          callbacks.onFlowNodeStatus?.(p.status, p.name, p.nodeId);
        }
        break;
      }
      case 'interactive': {
        const parsed = tryParseJSON(data);
        if (parsed && typeof parsed === 'object' && parsed !== null) {
          const wrapper = parsed as any;
          const inner = wrapper.interactive;
          if (inner && inner.params) {
            const interactiveData: InteractiveData = {
              type: inner.type || 'userSelect',
              description: inner.params.description || '',
              userSelectOptions: inner.params.userSelectOptions,
              inputForm: inner.params.inputForm,
            };
            const jsonResult = findJSONPayload(accumulatedText);
            if (jsonResult) {
              interactiveData.jsonPayload = jsonResult.payload;
              accumulatedText = '';
            }
            callbacks.onInteractive?.(interactiveData);
          }
        }
        break;
      }
      case 'flowResponses': {
        const parsed = tryParseJSON(data);
        if (Array.isArray(parsed)) {
          callbacks.onFlowResponses?.(parsed);
        }
        break;
      }
      case 'error': {
        callbacks.onError?.(data);
        break;
      }
    }
  }

  callbacks.onDone?.();
  return resolvedChatId;
}

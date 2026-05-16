import type { TravelRecommendation, OrderResult, PaymentInfo } from '../types';

export function tryParseJSON(text: string): unknown | null {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function findJSONPayload(accumulatedText: string): { payload: unknown; raw: string } | null {
  if (!accumulatedText) return null;
  const trimmed = accumulatedText.trim();
  const direct = tryParseJSON(trimmed);
  if (direct) return { payload: direct, raw: trimmed };

  let depth = 0;
  let start = -1;
  for (let i = trimmed.length - 1; i >= 0; i--) {
    if (trimmed[i] === '}') {
      if (depth === 0) start = i;
      depth++;
    } else if (trimmed[i] === '{') {
      depth--;
      if (depth === 0 && start !== -1) {
        const raw = trimmed.slice(i, start + 1);
        const candidate = tryParseJSON(raw);
        if (candidate) return { payload: candidate, raw };
        start = -1;
      }
    }
  }
  return null;
}

export function renderMarkdown(text: string): string {
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  html = html
    .replace(/^### (.+)$/gm, '<h3 class="text-base font-semibold text-gray-800 mt-3 mb-1">$1</h3>')
    .replace(/^## (.+)$/gm, '<h3 class="text-lg font-semibold text-gray-800 mt-3 mb-1">$1</h3>')
    .replace(/^# (.+)$/gm, '<h2 class="text-lg font-semibold text-gray-800 mt-3 mb-1">$1</h2>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold">$1</strong>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" class="text-primary-500 underline">$1</a>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 text-sm text-gray-700">$1</li>')
    .replace(/\n/g, '<br/>');

  return html;
}

export function isTravelRecommendation(data: unknown): data is TravelRecommendation {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  return (
    typeof d.currentTrip === 'object' &&
    Array.isArray(d.options) &&
    d.options.length > 0
  );
}

export function isOrderResult(data: unknown): data is OrderResult {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  return Array.isArray(d.orders) && typeof d.allSuccess === 'boolean';
}

export function isPaymentInfo(data: unknown): data is PaymentInfo {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  return (
    Array.isArray(d.orders) &&
    typeof d.totalAmount === 'number' &&
    typeof d.payLink === 'string'
  );
}

export function formatPrice(price: number): string {
  return `¥${price.toLocaleString('zh-CN')}`;
}

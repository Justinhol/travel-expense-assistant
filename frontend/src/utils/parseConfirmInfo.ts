import type { ConfirmTripDay, ConfirmTripItem } from '../types';

interface ParsedConfirmInfo {
  title: string;
  trips: ConfirmTripDay[];
}

export function parseConfirmInfo(markdown: string): ParsedConfirmInfo | null {
  if (!markdown) return null;

  // 提取标题
  let title = '';
  let content = markdown;
  if (content.startsWith('请确认您的差旅信息')) {
    title = '请确认您的差旅信息';
    content = content.replace(/^请确认您的差旅信息[：:]?\n*/, '');
  } else if (content.startsWith('请确认您的行程信息')) {
    title = '请确认您的行程信息';
    content = content.replace(/^请确认您的行程信息[：:]?\n*/, '');
  } else {
    return null;
  }

  const trips: ConfirmTripDay[] = [];

  // 按 ### 分割每天
  const dayParts = content.split(/###\s+/).filter(Boolean);

  for (const part of dayParts) {
    const lines = part.split('\n');
    const headerLine = lines[0] || '';

    // 解析日期和周几: "2026年5月18日  周一"
    const dateMatch = headerLine.match(/(\d{4}年\d{1,2}月\d{1,2}日)\s*(周[一二三四五六日])?/);
    if (!dateMatch) continue;

    const date = dateMatch[1];
    const weekday = dateMatch[2] || '';

    // 解析每个行程项
    const items: ConfirmTripItem[] = [];
    const bodyText = lines.slice(1).join('\n');

    // 按 **类型** 分割
    const itemParts = bodyText.split(/\*\*(.+?)\*\*/).filter(Boolean);

    for (let i = 0; i < itemParts.length; i += 2) {
      const typeLabel = itemParts[i]?.trim();
      const fieldsText = itemParts[i + 1]?.trim() || '';

      let type: ConfirmTripItem['type'] | null = null;
      if (typeLabel?.includes('高铁') || typeLabel?.includes('车次')) {
        type = 'train';
      } else if (typeLabel?.includes('飞机') || typeLabel?.includes('航班')) {
        type = 'flight';
      } else if (typeLabel?.includes('酒店')) {
        type = 'hotel';
      }

      if (!type) continue;

      // 提取 【字段】：值
      const fields: Record<string, string> = {};
      const fieldMatches = fieldsText.matchAll(/【(.+?)】：(.+)/g);
      for (const m of fieldMatches) {
        fields[m[1]] = m[2];
      }

      if (Object.keys(fields).length > 0) {
        items.push({ type, fields });
      }
    }

    if (items.length > 0) {
      trips.push({ date, weekday, items });
    }
  }

  if (trips.length === 0) return null;

  return { title, trips };
}

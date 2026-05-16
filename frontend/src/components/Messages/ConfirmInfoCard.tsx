import type { SelectOption, ConfirmTripDay, ConfirmTripItem } from '../../types';

interface Props {
  title: string;
  trips: ConfirmTripDay[];
  options: SelectOption[];
  onSelect: (value: string) => void;
  disabled?: boolean;
}

const typeConfig: Record<string, { icon: string; label: string; color: string; bg: string; border: string }> = {
  train: { icon: '🚄', label: '高铁', color: '#2563EB', bg: 'bg-blue-50', border: 'border-l-blue-500' },
  flight: { icon: '✈️', label: '飞机', color: '#7C3AED', bg: 'bg-purple-50', border: 'border-l-purple-500' },
  hotel: { icon: '🏨', label: '酒店', color: '#EA580C', bg: 'bg-orange-50', border: 'border-l-orange-500' },
};

function TripItemRow({ item }: { item: ConfirmTripItem }) {
  const cfg = typeConfig[item.type] || typeConfig.train;
  const f = item.fields;

  // 提取已知结构的字段，其余作为自由字段
  const keys = Object.keys(f);

  // 找出主标识字段
  const primaryKey = keys.find((k) =>
    ['车次编号', '航班编号', '酒店名称'].includes(k)
  );
  const primaryValue = primaryKey ? f[primaryKey] : null;

  // 构建路线文本
  let routeText = '';
  if (item.type === 'train') {
    routeText = [f['出发站'], f['到达站']].filter(Boolean).join(' → ');
  } else if (item.type === 'flight') {
    routeText = [f['出发机场'], f['到达机场']].filter(Boolean).join(' → ');
  } else if (item.type === 'hotel') {
    routeText = [f['入住日期'], f['退房日期']].filter(Boolean).join(' → ');
  }

  // 收集其他字段（排除主标识和已用于路线的字段）
  const routeKeys = new Set(
    item.type === 'train'
      ? ['出发站', '到达站', '车次编号']
      : item.type === 'flight'
      ? ['出发机场', '到达机场', '航班编号']
      : ['酒店名称', '入住日期', '退房日期']
  );

  const otherFields = keys.filter((k) => !routeKeys.has(k));

  return (
    <div className={`flex items-start gap-3 pl-3 py-1.5 border-l-2 ${cfg.border} ${cfg.bg} rounded-r-md`}>
      <span className="text-lg mt-0.5">{cfg.icon}</span>
      <div className="min-w-0 flex-1">
        <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">{cfg.label}</span>
        <div className="text-sm text-gray-700 space-y-0.5 mt-0.5">
          {/* 主标识 */}
          {primaryValue && (
            <div className="font-medium">{primaryValue}</div>
          )}
          {/* 路线 */}
          {routeText && (
            <div className="text-xs text-gray-500">{routeText}</div>
          )}
          {/* 其他字段 — 动态展示 */}
          {otherFields.length > 0 && (
            <div className="text-xs text-gray-400 flex flex-wrap gap-x-3 gap-y-0.5">
              {otherFields.map((k) => {
                const v = f[k];
                if (!v) return null;
                const isPrice = k.includes('价格') || k.includes('票价') || k.includes('预算');
                return (
                  <span key={k} className={isPrice ? 'text-primary-500 font-medium' : ''}>
                    {k}：{v}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ConfirmInfoCard({ title, trips, options, onSelect, disabled }: Props) {
  return (
    <div className="flex justify-start">
      <div className="max-w-[90%] w-full">
        <div className="bg-white rounded-2xl rounded-bl-md shadow-sm overflow-hidden">
          {/* 标题区 */}
          <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-4 py-3">
            <h3 className="text-white text-sm font-semibold">{title}</h3>
            <p className="text-primary-100 text-xs mt-0.5">
              共 {trips.length} 天行程 · {trips.reduce((s, d) => s + d.items.length, 0)} 项安排
            </p>
          </div>

          {/* 行程卡片区 */}
          <div className="px-4 py-3 space-y-3">
            {trips.map((day, di) => (
              <div
                key={day.date}
                className="bg-gray-50/70 rounded-xl p-3"
                style={{
                  animation: `think-step-in 0.25s ease-out ${di * 0.08}s both`,
                }}
              >
                {/* 日期徽章 */}
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-gray-200 rounded-full text-xs font-medium text-gray-700 shadow-sm">
                    <svg className="w-3 h-3 text-primary-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                    {day.date}
                  </span>
                  {day.weekday && (
                    <span className="text-xs text-gray-400">{day.weekday}</span>
                  )}
                </div>

                {/* 行程项 */}
                <div className="space-y-1.5">
                  {day.items.map((item, ii) => (
                    <TripItemRow key={`${item.type}-${ii}`} item={item} />
                  ))}
                </div>

                {/* 日行程箭头连接 */}
                {day.items.length > 1 && (
                  <div className="flex justify-center mt-2">
                    <svg className="w-4 h-4 text-gray-300" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* 操作按钮 */}
          {options.length > 0 && (
            <div className="flex flex-wrap gap-2 px-4 pb-4">
              {options.map((opt) => {
                const label = opt.value || opt.key;
                const isPrimary = label.includes('确认');
                const isDanger = label.includes('取消');
                return (
                  <button
                    key={opt.key}
                    onClick={() => !disabled && onSelect(opt.value || opt.key)}
                    disabled={disabled}
                    className={
                      isPrimary
                        ? 'btn-primary text-sm py-2 px-6 disabled:opacity-50'
                        : isDanger
                        ? 'border border-gray-300 text-gray-600 hover:bg-gray-50 font-medium py-2 px-6 rounded-lg transition-colors text-sm disabled:opacity-50'
                        : 'border border-primary-500 text-primary-500 hover:bg-primary-50 font-medium py-2 px-6 rounded-lg transition-colors text-sm disabled:opacity-50'
                    }
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import type { InteractiveData } from '../../types';
import { isTravelRecommendation, isOrderResult, isPaymentInfo, renderMarkdown } from '../../utils/parseResponse';
import { parseConfirmInfo } from '../../utils/parseConfirmInfo';
import TravelCard from './TravelCard';
import OrderResultCard from './OrderResultCard';
import PaymentLinkCard from './PaymentLinkCard';
import ConfirmInfoCard from './ConfirmInfoCard';

interface Props {
  data: InteractiveData;
  onSelect: (value: string) => void;
  disabled?: boolean;
}

export default function InteractiveSelector({ data, onSelect, disabled }: Props) {
  const jsonPayload = data.jsonPayload;

  if (jsonPayload) {
    if (isTravelRecommendation(jsonPayload)) {
      // 收集行程选项中的标识字段，用于去重
      const travelIds = new Set<string>();
      for (const opt of jsonPayload.options) {
        if (opt.flightNo) travelIds.add(opt.flightNo);
        if (opt.trainNo) travelIds.add(opt.trainNo);
        if (opt.hotelName) travelIds.add(opt.hotelName);
      }
      const extraOptions = (data.userSelectOptions || []).filter((opt) => {
        const label = opt.value || opt.key;
        for (const id of travelIds) {
          if (label.includes(id)) return false;
        }
        return true;
      });

      return (
        <div className="flex justify-start">
          <div className="max-w-[90%] w-full">
            <div className="bg-white rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
              {data.description && (
                <div
                  className="text-sm text-gray-700 mb-3 markdown-body"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(data.description) }}
                />
              )}
              <div className="grid grid-cols-1 gap-2 mb-3">
                {jsonPayload.options.map((opt, idx) => (
                  <TravelCard key={opt.key || idx} option={opt} onSelect={onSelect} disabled={disabled} />
                ))}
              </div>
              {extraOptions.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {extraOptions.map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => !disabled && onSelect(opt.value || opt.key)}
                      disabled={disabled}
                      className="btn-outline text-xs py-1.5 px-4 disabled:opacity-50"
                    >
                      {opt.value || opt.key}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (isOrderResult(jsonPayload)) {
      return (
        <div className="flex justify-start">
          <div className="max-w-[90%] w-full">
            <div className="bg-white rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
              {data.description && (
                <div
                  className="text-sm text-gray-700 mb-3 markdown-body"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(data.description) }}
                />
              )}
              <OrderResultCard result={jsonPayload} />
              {data.userSelectOptions && data.userSelectOptions.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {data.userSelectOptions.map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => !disabled && onSelect(opt.value || opt.key)}
                      disabled={disabled}
                      className={
                        opt.key.includes('取消')
                          ? 'border border-gray-300 text-gray-500 hover:bg-gray-50 font-medium py-2 px-6 rounded-lg transition-colors text-sm disabled:opacity-50'
                          : 'btn-primary text-sm py-2 px-6 disabled:opacity-50'
                      }
                    >
                      {opt.value || opt.key}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    if (isPaymentInfo(jsonPayload)) {
      return (
        <div className="flex justify-start">
          <div className="max-w-[90%] w-full">
            <PaymentLinkCard info={jsonPayload} />
          </div>
        </div>
      );
    }
  }

  // 检测确认信息（差旅确认 / 行程确认）
  if (data.description) {
    const confirmParsed = parseConfirmInfo(data.description);
    if (confirmParsed) {
      return (
        <ConfirmInfoCard
          title={confirmParsed.title}
          trips={confirmParsed.trips}
          options={data.userSelectOptions || []}
          onSelect={onSelect}
          disabled={disabled}
        />
      );
    }
  }

  const options = data.userSelectOptions || [];
  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] bg-white rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
        {data.description && (
          <div
            className="text-sm text-gray-700 mb-3 markdown-body"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(data.description) }}
          />
        )}
        <div className="flex flex-wrap gap-2">
          {options.map((opt) => {
            const label = opt.value || opt.key;
            const isDanger = label.includes('取消');
            const isPrimary = label.includes('确认') || label.includes('搜索');
            return (
              <button
                key={opt.key}
                onClick={() => !disabled && onSelect(opt.value || opt.key)}
                disabled={disabled}
                className={
                  isPrimary
                    ? 'btn-primary text-sm py-1.5 px-5 disabled:opacity-50'
                    : isDanger
                    ? 'border border-gray-300 text-gray-600 hover:bg-gray-50 font-medium py-1.5 px-5 rounded-lg transition-colors text-sm disabled:opacity-50'
                    : 'border border-primary-500 text-primary-500 hover:bg-primary-50 font-medium py-1.5 px-5 rounded-lg transition-colors text-sm disabled:opacity-50'
                }
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

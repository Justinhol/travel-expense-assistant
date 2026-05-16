import { useState } from 'react';
import type { TravelOption } from '../../types';
import { formatPrice } from '../../utils/parseResponse';

interface Props {
  option: TravelOption;
  onSelect: (value: string) => void;
  disabled?: boolean;
}

const starStr = (level: number | undefined) =>
  level ? '★'.repeat(Math.min(level, 5)) : '';

export default function TravelCard({ option, onSelect, disabled }: Props) {
  const [expanded, setExpanded] = useState(false);

  const renderContent = () => {
    if (option.type === 'train') {
      return (
        <>
          <div className="flex items-center justify-between mb-2">
            <span className="text-lg font-bold text-primary-600">{option.trainNo}</span>
            <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded">{option.seatType || '二等座'}</span>
          </div>
          <div className="flex items-center justify-between text-sm mb-1">
            <div className="text-center">
              <div className="text-xl font-semibold text-gray-800">{option.departureTime}</div>
              <div className="text-xs text-gray-500">{option.departureStation}</div>
            </div>
            <div className="flex flex-col items-center px-3">
              <span className="text-xs text-gray-400">{option.duration}</span>
              <div className="w-16 h-px bg-gray-300 my-1 relative">
                <span className="absolute -right-1 -top-1 text-gray-400 text-[10px]">→</span>
              </div>
            </div>
            <div className="text-center">
              <div className="text-xl font-semibold text-gray-800">{option.arriveTime}</div>
              <div className="text-xs text-gray-500">{option.arriveStation}</div>
            </div>
          </div>
        </>
      );
    }

    if (option.type === 'flight') {
      return (
        <>
          <div className="flex items-center justify-between mb-2">
            <span className="text-lg font-bold text-primary-600">{option.flightNo}</span>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded">{option.cabinType || '经济舱'}</span>
              <span className="text-xs text-gray-400">{option.airline}</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-sm mb-1">
            <div className="text-center">
              <div className="text-xl font-semibold text-gray-800">{option.departureTime}</div>
              <div className="text-xs text-gray-500">{option.departureStation}</div>
            </div>
            <div className="flex flex-col items-center px-3">
              <span className="text-xs text-gray-400">{option.duration}</span>
              <div className="w-16 h-px bg-gray-300 my-1 relative">
                <span className="absolute -right-1 -top-1 text-gray-400 text-[10px]">→</span>
              </div>
              {option.stopover !== undefined && (
                <span className="text-[10px] text-gray-400">{option.stopover ? '经停' : '直飞'}</span>
              )}
            </div>
            <div className="text-center">
              <div className="text-xl font-semibold text-gray-800">{option.arriveTime}</div>
              <div className="text-xs text-gray-500">{option.arriveStation}</div>
            </div>
          </div>
        </>
      );
    }

    if (option.type === 'hotel') {
      return (
        <>
          <div className="flex items-center justify-between mb-1">
            <span className="text-lg font-bold text-gray-800">{option.hotelName}</span>
            {option.starLevel ? (
              <span className="text-xs text-yellow-500">{starStr(option.starLevel)}</span>
            ) : null}
          </div>
          <div className="text-xs text-gray-500 mb-1">
            {[option.hotelLevel, option.roomType].filter(Boolean).join(' · ')}
          </div>
          {option.address && (
            <div className="text-xs text-gray-400">{option.address} {option.distance ? `(${option.distance})` : ''}</div>
          )}
        </>
      );
    }

    return null;
  };

  return (
    <div
      onClick={() => !disabled && onSelect(option.key)}
      className={`card-hover bg-white border border-gray-100 rounded-card p-4 ${
        disabled ? 'opacity-50 pointer-events-none' : 'hover:border-primary-300 hover:bg-primary-50/30'
      }`}
    >
      {renderContent()}
      <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-50">
        <span className="text-xl font-bold text-primary-500">{formatPrice(option.price)}</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setExpanded(!expanded);
          }}
          className="text-xs text-gray-400 hover:text-primary-500"
        >
          {expanded ? '收起' : '详情'}
        </button>
      </div>
      {expanded && (
        <div className="mt-2 pt-2 border-t border-gray-50 text-xs text-gray-500 space-y-1">
          {option.type === 'train' && (
            <>
              <div className="flex justify-between"><span>车次类型</span><span>高铁</span></div>
              <div className="flex justify-between"><span>历时</span><span>{option.duration}</span></div>
              <div className="flex justify-between"><span>座位等级</span><span>{option.seatType || '二等座'}</span></div>
              {option.leftTicket !== undefined && (
                <div className="flex justify-between"><span>剩余票数</span><span className={option.leftTicket < 10 ? 'text-danger' : ''}>{option.leftTicket}张</span></div>
              )}
            </>
          )}
          {option.type === 'flight' && (
            <>
              <div className="flex justify-between"><span>航空公司</span><span>{option.airline}</span></div>
              <div className="flex justify-between"><span>历时</span><span>{option.duration}</span></div>
              <div className="flex justify-between"><span>舱位</span><span>{option.cabinType || '经济舱'}</span></div>
              <div className="flex justify-between"><span>经停</span><span>{option.stopover ? '是' : '否'}</span></div>
              {option.leftSeat !== undefined && (
                <div className="flex justify-between"><span>剩余座位</span><span className={option.leftSeat < 10 ? 'text-danger' : ''}>{option.leftSeat}座</span></div>
              )}
            </>
          )}
          {option.type === 'hotel' && (
            <>
              <div className="flex justify-between"><span>星级</span><span className="text-yellow-500">{starStr(option.starLevel)} {option.hotelLevel || ''}</span></div>
              <div className="flex justify-between"><span>房型</span><span>{option.roomType}</span></div>
              <div className="flex justify-between"><span>地址</span><span className="text-right max-w-[200px]">{option.address}</span></div>
              {option.distance && (
                <div className="flex justify-between"><span>距目标地点</span><span>{option.distance}</span></div>
              )}
              <div className="flex justify-between"><span>含早餐</span><span>{option.hasBreakfast ? '是' : '否'}</span></div>
              {option.rating && (
                <div className="flex justify-between"><span>评分</span><span>{option.rating}分</span></div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

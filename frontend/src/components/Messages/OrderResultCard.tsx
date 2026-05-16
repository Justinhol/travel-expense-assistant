import type { OrderResult } from '../../types';
import { formatPrice } from '../../utils/parseResponse';

interface Props {
  result: OrderResult;
}

export default function OrderResultCard({ result }: Props) {
  const successCount = result.orders.filter((o) => o.status === 'success').length;
  const failCount = result.orders.filter((o) => o.status === 'fail').length;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-3">
        {result.allSuccess ? (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-success">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            全部下单成功 ({successCount}/{result.orders.length})
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-danger">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            成功 {successCount} 个，失败 {failCount} 个
          </span>
        )}
      </div>

      {result.orders.map((order) => (
        <div
          key={order.orderId}
          className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
            order.status === 'success' ? 'bg-green-50' : 'bg-red-50'
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                order.status === 'success' ? 'bg-success' : 'bg-danger'
              }`}
            />
            <span className="text-gray-700">{order.orderId}</span>
            {order.amount && (
              <span className="text-gray-500 text-xs">{formatPrice(order.amount)}</span>
            )}
          </div>
          <span
            className={`text-xs ${
              order.status === 'success' ? 'text-success' : 'text-danger'
            }`}
          >
            {order.message}
          </span>
        </div>
      ))}
    </div>
  );
}

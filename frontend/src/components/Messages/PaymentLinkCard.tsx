import type { PaymentInfo } from '../../types';
import { formatPrice } from '../../utils/parseResponse';

interface Props {
  info: PaymentInfo;
}

export default function PaymentLinkCard({ info }: Props) {
  return (
    <div className="bg-white rounded-2xl rounded-bl-md px-4 py-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <svg className="w-5 h-5 text-success" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
        <span className="text-sm font-medium text-gray-800">订单已生成</span>
      </div>

      <div className="space-y-1 mb-3">
        {info.orders.map((o) => (
          <div key={o.orderId} className="flex justify-between text-sm text-gray-500">
            <span>{o.orderId}</span>
            <span>{formatPrice(o.amount)}</span>
          </div>
        ))}
        <div className="flex justify-between pt-2 border-t border-gray-100">
          <span className="text-sm font-semibold text-gray-800">合计</span>
          <span className="text-lg font-bold text-primary-500">{formatPrice(info.totalAmount)}</span>
        </div>
      </div>

      <a
        href={info.payLink}
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full text-center bg-primary-500 hover:bg-primary-600 text-white font-medium py-2.5 rounded-lg transition-colors text-sm"
      >
        前往携程支付
      </a>
      <p className="text-xs text-gray-400 text-center mt-2">
        点击按钮将跳转至携程完成支付（模拟链接）
      </p>
    </div>
  );
}

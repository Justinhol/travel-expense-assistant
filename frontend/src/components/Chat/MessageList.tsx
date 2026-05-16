import type { Message } from '../../types';
import UserBubble from '../Messages/UserBubble';
import AssistantBubble from '../Messages/AssistantBubble';
import ThinkingBubble from '../Messages/ThinkingBubble';
import InteractiveSelector from '../Messages/InteractiveSelector';
import InteractiveForm from '../Messages/InteractiveForm';

interface Props {
  messages: Message[];
  resolvedInteractiveIds: Set<string>;
  onSelect: (value: string) => void;
}

export default function MessageList({ messages, resolvedInteractiveIds, onSelect }: Props) {
  return (
    <div className="flex-1 overflow-y-auto chat-scrollbar px-4 py-4">
      <div className="max-w-3xl mx-auto space-y-4">
        {messages.length === 0 && (
          <div className="text-center mt-20">
            <div className="text-5xl mb-4">✈️</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">差旅报销助手</h2>
            <p className="text-gray-500 text-sm mb-3">
              您好，我是差旅报销助手，可以告诉我出差的时间地点、酒店和交通偏好，我将自动为您订票订酒店以及报销。
            </p>
            <div className="inline-block bg-gray-50 border border-gray-100 rounded-lg px-4 py-2.5 text-xs text-gray-400 text-left">
              参考：我下周一从广州坐飞机去上海浦东新区张江科技园出差，周二坐高铁去北京中关村软件园，周三坐飞机回广州，酒店每晚预算300块钱以内。
            </div>
          </div>
        )}
        {messages.map((msg) => {
          if (msg.role === 'interactive') {
            const isResolved = resolvedInteractiveIds.has(msg.id);
            if (msg.interactiveType === 'userSelect') {
              return (
                <InteractiveSelector
                  key={msg.id}
                  data={msg.data}
                  onSelect={onSelect}
                  disabled={isResolved}
                />
              );
            }
            return (
              <InteractiveForm
                key={msg.id}
                data={msg.data}
                onSubmit={onSelect}
                disabled={isResolved}
              />
            );
          }
          if (msg.role === 'thinking') {
            return <ThinkingBubble key={msg.id} content={msg.content} />;
          }
          if (msg.role === 'user') {
            return <UserBubble key={msg.id} content={msg.content} />;
          }
          return <AssistantBubble key={msg.id} content={msg.content} />;
        })}
      </div>
    </div>
  );
}

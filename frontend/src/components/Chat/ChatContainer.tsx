import { useChat } from '../../hooks/useChat';
import MessageList from './MessageList';
import ChatInput from './ChatInput';
import Header from '../Layout/Header';

export default function ChatContainer() {
  const {
    messages,
    isLoading,
    currentInteractive,
    error,
    resolvedInteractiveIds,
    sendUserMessage,
    respondToInteractive,
    newChat,
  } = useChat();

  const handleSend = (text: string) => {
    sendUserMessage(text);
  };

  const handleSelect = (value: string) => {
    respondToInteractive(value);
  };

  return (
    <div className="flex flex-col h-screen bg-[#F5F6FA]">
      <Header onNewChat={newChat} />
      <MessageList messages={messages} resolvedInteractiveIds={resolvedInteractiveIds} onSelect={handleSelect} />
      {error && (
        <div className="mx-4 mb-2 max-w-3xl mx-auto w-full">
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-2 text-sm">
            {error}
          </div>
        </div>
      )}
      {isLoading && (
        <div className="flex items-center gap-1 px-4 py-3 max-w-3xl mx-auto w-full">
          <div className="flex gap-1">
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          <span className="text-xs text-gray-400 ml-1">正在思考...</span>
        </div>
      )}
      <ChatInput onSend={handleSend} disabled={!!currentInteractive || isLoading} />
    </div>
  );
}

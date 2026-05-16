interface Props {
  onNewChat: () => void;
}

export default function Header({ onNewChat }: Props) {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-3xl mx-auto flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-2">
          <span className="text-xl">✈️</span>
          <h1 className="text-lg font-semibold text-gray-800">差旅报销助手</h1>
        </div>
        <button
          onClick={onNewChat}
          className="text-sm text-gray-500 hover:text-primary-500 transition-colors"
        >
          新会话
        </button>
      </div>
    </header>
  );
}

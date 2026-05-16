export default function ThinkingBubble({ content }: { content: string }) {
  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] bg-blue-50/80 border border-blue-100 rounded-xl px-3 py-2 text-xs text-gray-500">
        {content}
      </div>
    </div>
  );
}

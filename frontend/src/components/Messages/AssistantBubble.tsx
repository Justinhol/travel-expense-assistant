import { renderMarkdown } from '../../utils/parseResponse';

interface Props {
  content: string;
}

export default function AssistantBubble({ content }: Props) {
  return (
    <div className="flex justify-start">
      <div
        className="max-w-[85%] bg-white rounded-2xl rounded-bl-md px-4 py-2.5 text-sm leading-relaxed text-gray-800 shadow-sm markdown-body"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
      />
    </div>
  );
}

interface Props {
  content: string;
}

export default function UserBubble({ content }: Props) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[75%] bg-primary-500 text-white rounded-2xl rounded-br-md px-4 py-2.5 text-sm leading-relaxed shadow-sm">
        {content}
      </div>
    </div>
  );
}

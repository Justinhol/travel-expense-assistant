import { useState, useCallback, useRef } from 'react';
import { sendChatMessage } from '../api/chat';
import { findJSONPayload } from '../utils/parseResponse';
import type { Message, InteractiveData } from '../types';

let idCounter = 0;
function nextId(): string {
  return `msg_${++idCounter}_${Date.now()}`;
}

function uuid(): string {
  return crypto.randomUUID();
}

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentInteractive, setCurrentInteractive] = useState<InteractiveData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resolvedInteractiveIds, setResolvedInteractiveIds] = useState<Set<string>>(new Set());
  const chatIdRef = useRef<string>(uuid());
  const assistantMsgRef = useRef<string>('');

  const addMessage = useCallback((msg: Message) => {
    setMessages((prev) => [...prev, msg]);
  }, []);

  const updateLastAssistant = useCallback((content: string) => {
    setMessages((prev) => {
      const updated = [...prev];
      const last = updated[updated.length - 1];
      if (last && last.role === 'assistant') {
        updated[updated.length - 1] = { ...last, content } as Message;
      }
      return updated;
    });
  }, []);

  const sendMessageInternal = useCallback(
    async (content: string, showUserMessage: boolean) => {
      if (!content.trim() || isLoading) return;

      setError(null);
      setIsLoading(true);

      if (showUserMessage) {
        addMessage({
          id: nextId(),
          role: 'user',
          content: content.trim(),
          timestamp: Date.now(),
        });
      }

      assistantMsgRef.current = '';

      try {
        const returnedChatId = await sendChatMessage(
          chatIdRef.current,
          content.trim(),
          {
            onText: (text) => {
              assistantMsgRef.current = text;
              updateLastAssistant(text);
            },
            onInteractive: (data) => {
              let thinkingText = '';
              if (assistantMsgRef.current) {
                const jsonResult = findJSONPayload(assistantMsgRef.current);
                thinkingText = assistantMsgRef.current;
                if (jsonResult) {
                  thinkingText = thinkingText.replace(jsonResult.raw, '').trim();
                }
                thinkingText = thinkingText.replace(/正在为您[^\n。]*[。]?\n?/g, '').trim();
                setMessages((prev) => {
                  const updated = [...prev];
                  const last = updated[updated.length - 1];
                  if (last && last.role === 'assistant') {
                    updated.pop();
                  }
                  return updated;
                });
                assistantMsgRef.current = '';
              }
              // 思考状态作为消息插入到交互消息之前
              if (thinkingText) {
                addMessage({
                  id: nextId(),
                  role: 'thinking',
                  content: thinkingText,
                  timestamp: Date.now(),
                });
              }
              setCurrentInteractive(data);
              addMessage({
                id: nextId(),
                role: 'interactive',
                interactiveType: data.type,
                data,
                timestamp: Date.now(),
              });
            },
            onFlowNodeStatus: (_status, _name, _nodeId) => {},
            onFlowResponses: (_responses) => {},
            onError: (err) => {
              setError(err);
            },
            onDone: () => {
              if (assistantMsgRef.current) {
                let text = assistantMsgRef.current;
                const jsonResult = findJSONPayload(text);
                if (jsonResult) {
                  text = text.replace(jsonResult.raw, '').trim();
                }
                // 剥离内部进度提示语
                text = text.replace(/正在为您[^\n。]*[。]?\n?/g, '').trim();
                if (text) {
                  addMessage({
                    id: nextId(),
                    role: 'assistant',
                    content: text,
                    timestamp: Date.now(),
                  });
                }
                assistantMsgRef.current = '';
              }
            },
          }
        );

        if (returnedChatId) {
          chatIdRef.current = returnedChatId;
        }
      } catch (err: any) {
        setError(err.message || '请求失败，请重试');
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, addMessage, updateLastAssistant]
  );

  const sendUserMessage = useCallback(
    (content: string) => sendMessageInternal(content, true),
    [sendMessageInternal]
  );

  const respondToInteractive = useCallback(
    (response: string) => {
      const ids = messages.filter(m => m.role === 'interactive').map(m => m.id);
      setResolvedInteractiveIds((prev) => {
        const next = new Set(prev);
        ids.forEach(id => next.add(id));
        return next;
      });
      setCurrentInteractive(null);
      sendMessageInternal(response, false);
    },
    [sendMessageInternal, messages]
  );

  const newChat = useCallback(() => {
    setMessages([]);
    setCurrentInteractive(null);
    setError(null);
    setResolvedInteractiveIds(new Set());
    chatIdRef.current = uuid();
    assistantMsgRef.current = '';
  }, []);

  return {
    messages,
    isLoading,
    currentInteractive,
    error,
    resolvedInteractiveIds,
    sendUserMessage,
    respondToInteractive,
    newChat,
    setError,
  };
}

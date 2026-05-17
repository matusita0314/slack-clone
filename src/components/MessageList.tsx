import { useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { Message } from './Message';

export function MessageList() {
  const { state } = useChat();
  const channelId = state.currentChannelId;
  const list = state.messages[channelId] ?? [];
  const containerRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom whenever channel changes or messages length changes
  useEffect(() => {
    const el = containerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [channelId, list.length]);

  let prevUser: string | null = null;
  return (
    <div className="messages" ref={containerRef}>
      <div className="day-divider"><span>今日</span></div>
      {list.map(m => {
        const grouped = m.userId === prevUser;
        prevUser = m.userId;
        return (
          <Message
            key={m.id}
            message={m}
            channelId={channelId}
            grouped={grouped}
            inThread={false}
          />
        );
      })}
    </div>
  );
}

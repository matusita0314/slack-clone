import { useEffect, useRef } from 'react';
import { useChat } from '../context/ChatContext';
import { Message } from './Message';
import { MessageInput } from './MessageInput';

export function ThreadPanel() {
  const { state, closeThread, sendThreadReply } = useChat();
  const open = state.openThreadParentId !== null && state.openThreadChannelId !== null;
  const bodyRef = useRef<HTMLDivElement>(null);

  const channelId = state.openThreadChannelId;
  const parentId = state.openThreadParentId;
  const parent = open && channelId && parentId
    ? (state.messages[channelId] || []).find(m => m.id === parentId) || null
    : null;

  // Build subtitle from channel
  let sub = '';
  if (channelId) {
    const ch = state.channels.find(c => c.id === channelId);
    if (ch) sub = ch.type === 'channel' ? `#${ch.name}` : `@${ch.name}`;
  }

  useEffect(() => {
    if (!open) return;
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [open, parent?.replies.length]);

  return (
    <aside className={`thread-panel${open ? ' open' : ''}`}>
      <div className="thread-header">
        <div>
          <div className="title">スレッド</div>
          <div className="sub">{sub}</div>
        </div>
        <button className="thread-close" title="閉じる" onClick={closeThread}>×</button>
      </div>
      <div className="thread-body" ref={bodyRef}>
        {parent && channelId && (
          <>
            <div className="thread-parent">
              <Message message={parent} channelId={channelId} grouped={false} inThread={true} />
            </div>
            <div className="thread-replies-bar">
              {parent.replies.length} 件の返信
            </div>
            {(() => {
              let prevUser: string | null = null;
              return parent.replies.map(r => {
                const grouped = r.userId === prevUser;
                prevUser = r.userId;
                return (
                  <Message
                    key={r.id}
                    message={r}
                    channelId={channelId}
                    grouped={grouped}
                    inThread={true}
                  />
                );
              });
            })()}
          </>
        )}
      </div>
      <div className="thread-composer-wrap">
        <MessageInput
          placeholder="返信..."
          compact
          resetKey={parentId ?? ''}
          onSend={text => {
            if (channelId && parentId) sendThreadReply(channelId, parentId, text);
          }}
        />
      </div>
    </aside>
  );
}

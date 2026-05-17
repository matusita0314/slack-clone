import { useEffect, useState } from 'react';
import { useChat } from '../context/ChatContext';
import type { Message as MessageType } from '../types';
import { EMOJIS } from '../data';
import { formatBody, initials } from '../utils';

type Props = {
  message: MessageType;
  channelId: string;
  grouped: boolean;
  inThread: boolean;
};

export function Message({ message, channelId, grouped, inThread }: Props) {
  const { state, toggleReaction, openThread } = useChat();
  const [pickerOpen, setPickerOpen] = useState(false);

  // Close picker on any document click
  useEffect(() => {
    if (!pickerOpen) return;
    const handler = () => setPickerOpen(false);
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [pickerOpen]);

  const user = state.users[message.userId] ?? { id: message.userId, name: message.userId, color: '#777' };
  const me = state.currentUserId;
  const bodyHtml = formatBody(message.text, message.typed);

  const replyUserIds = Array.from(new Set(message.replies.map(r => r.userId))).slice(0, 3);
  const lastReplyTime = message.replies.length > 0 ? message.replies[message.replies.length - 1].timestamp : '';

  return (
    <div className={`msg${grouped ? ' grouped' : ''}`}>
      {grouped && <div className="hover-time">{message.timestamp}</div>}
      <div className="avatar" style={{ background: user.color }}>{initials(user.name)}</div>
      <div className="head">
        <span className="user">{user.name}</span>
        <span className="time">{message.timestamp}</span>
      </div>
      <div className="body">
        <span dangerouslySetInnerHTML={{ __html: bodyHtml }} />
        <div className="reactions">
          {message.reactions.map(r => {
            const mine = r.userIds.includes(me);
            return (
              <span
                key={r.emoji}
                className={`chip${mine ? ' mine' : ''}`}
                onClick={e => {
                  e.stopPropagation();
                  toggleReaction(channelId, message.id, r.emoji);
                }}
              >
                <span className="emoji">{r.emoji}</span>
                <span className="count">{r.userIds.length}</span>
              </span>
            );
          })}
          {message.reactions.length > 0 && (
            <button
              className="chip add"
              title="リアクションを追加"
              onClick={e => {
                e.stopPropagation();
                setPickerOpen(v => !v);
              }}
            >
              😀<span style={{ fontSize: 11, marginLeft: 2 }}>+</span>
            </button>
          )}
        </div>
        {!inThread && message.replies.length > 0 && (
          <div
            className="thread-footer"
            onClick={e => {
              e.stopPropagation();
              openThread(channelId, message.id);
            }}
          >
            <div className="av-stack">
              {replyUserIds.map(uid => {
                const ru = state.users[uid] ?? { id: uid, name: uid, color: '#777' };
                return (
                  <div key={uid} className="av-mini" style={{ background: ru.color }}>{initials(ru.name)}</div>
                );
              })}
            </div>
            <span className="count-text">
              {message.replies.length} 件の返信
            </span>
            <span className="last-text">最後の返信 {lastReplyTime}</span>
          </div>
        )}
      </div>

      <div className="toolbar">
        <button title="リアクションを追加" onClick={e => { e.stopPropagation(); setPickerOpen(v => !v); }}>😀</button>
        {!inThread && (
          <button title="スレッドで返信" onClick={e => { e.stopPropagation(); openThread(channelId, message.id); }}>💬</button>
        )}
        <button title="共有">⤴</button>
        <button title="ブックマーク">🔖</button>
        <button title="その他">⋯</button>
      </div>

      <div className={`picker${pickerOpen ? ' open' : ''}`}>
        {EMOJIS.map(e => (
          <button
            key={e}
            onClick={ev => {
              ev.stopPropagation();
              toggleReaction(channelId, message.id, e);
              setPickerOpen(false);
            }}
          >
            {e}
          </button>
        ))}
      </div>
    </div>
  );
}

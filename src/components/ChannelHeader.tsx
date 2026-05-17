import { useChat } from '../context/ChatContext';
import { initials } from '../utils';

export function ChannelHeader() {
  const { state, currentChannel } = useChat();
  const ch = currentChannel();
  if (!ch) return null;

  const isDm = ch.type === 'dm';
  const sampleUserIds = ['alice', 'bob', 'carol', 'dave'];
  const memberCount = Object.keys(state.users).length;

  return (
    <header className="channel-header">
      <div className="channel-title">
        <div>
          <h1>
            {isDm ? (
              <><span style={{ color: '#1d1c1d', fontWeight: 500 }}>@</span> {ch.name} <span className="caret">▾</span></>
            ) : (
              <><span className="hash">#</span>{ch.name} <span className="caret">▾</span></>
            )}
          </h1>
          <div className="channel-topic">{ch.topic}</div>
        </div>
        <span className="star" title="チャンネルをスター">☆</span>
      </div>
      <div className="channel-meta">
        <div className="members-stack" title="メンバーを表示">
          {sampleUserIds.map(uid => {
            const u = state.users[uid];
            return (
              <div key={uid} className="av-mini" style={{ background: u.color }}>
                {initials(u.name)}
              </div>
            );
          })}
          <span className="count">{memberCount}</span>
        </div>
        <button className="meta-btn" title="ピン留め項目">📌</button>
        <button className="meta-btn" title="チャンネル詳細">ⓘ</button>
      </div>
    </header>
  );
}

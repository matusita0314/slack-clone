import { useEffect, useState } from 'react';
import { useChat } from '../context/ChatContext';

export function Sidebar() {
  const { state, selectChannel, toggleSection } = useChat();
  const [wsMenuOpen, setWsMenuOpen] = useState(false);

  useEffect(() => {
    const handler = () => setWsMenuOpen(false);
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const channels = state.channels.filter(c => c.type === 'channel');
  const dms = state.channels.filter(c => c.type === 'dm');
  const chCollapsed = state.collapsedSections.channels;
  const dmCollapsed = state.collapsedSections.dms;

  return (
    <aside className="sidebar">
      <div
        className="workspace"
        onClick={e => {
          // Don't open menu when clicking edit icon
          if ((e.target as HTMLElement).closest('.workspace-edit')) {
            e.stopPropagation();
            return;
          }
          e.stopPropagation();
          setWsMenuOpen(v => !v);
        }}
      >
        <div className="ws-left">
          <div className="workspace-name">Acme Inc</div>
          <span className="ws-caret">▾</span>
        </div>
        <div className="workspace-edit" title="新規メッセージ">✎</div>
        <div className={`ws-menu${wsMenuOpen ? ' open' : ''}`}>
          <div className="item">プロフィール</div>
          <div className="item">環境設定</div>
          <div className="sep" />
          <div className="item">Acme Inc にメンバーを招待</div>
          <div className="item">チャンネルを作成</div>
          <div className="sep" />
          <div className="item">サインアウト</div>
        </div>
      </div>

      <div className="me">
        <span className="dot" />
        <span className="name">あなた</span>
      </div>

      <div className="search-wrap">
        <div className="search">
          <span>🔎</span>
          <input type="text" placeholder="Acme Inc を検索" />
        </div>
      </div>

      <nav className="nav">
        <div className={`section${chCollapsed ? ' collapsed' : ''}`}>
          <div
            className="section-title"
            onClick={e => {
              if ((e.target as HTMLElement).closest('.add')) {
                e.stopPropagation();
                return;
              }
              toggleSection('channels');
            }}
          >
            <div className="left"><span className="chev">▾</span><span>チャンネル</span></div>
            <div className="add" title="チャンネルを追加">+</div>
          </div>
          <div className="section-body">
            {channels.map(ch => (
              <div
                key={ch.id}
                className={`nav-item${ch.id === state.currentChannelId ? ' active' : ''}`}
                onClick={() => selectChannel(ch.id)}
              >
                <span className="hash">#</span><span>{ch.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={`section${dmCollapsed ? ' collapsed' : ''}`}>
          <div
            className="section-title"
            onClick={e => {
              if ((e.target as HTMLElement).closest('.add')) {
                e.stopPropagation();
                return;
              }
              toggleSection('dms');
            }}
          >
            <div className="left"><span className="chev">▾</span><span>ダイレクトメッセージ</span></div>
            <div className="add" title="メンバーを招待">+</div>
          </div>
          <div className="section-body">
            {dms.map(dm => (
              <div
                key={dm.id}
                className={`nav-item${dm.id === state.currentChannelId ? ' active' : ''}`}
                onClick={() => selectChannel(dm.id)}
              >
                <span className={`dm-dot${dm.online ? '' : ' off'}`} />
                <span>{dm.name}</span>
              </div>
            ))}
          </div>
        </div>
      </nav>
    </aside>
  );
}

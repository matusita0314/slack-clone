import { ChatProvider, useChat } from './context/ChatContext';
import { TeamRail } from './components/TeamRail';
import { Sidebar } from './components/Sidebar';
import { ChannelHeader } from './components/ChannelHeader';
import { MessageList } from './components/MessageList';
import { MessageInput } from './components/MessageInput';
import { ThreadPanel } from './components/ThreadPanel';

function MainArea() {
  const { state, currentChannel, sendMessage } = useChat();
  const ch = currentChannel();
  const placeholder = ch
    ? (ch.type === 'dm' ? `${ch.name} にメッセージ` : `#${ch.name} にメッセージ`)
    : '';

  return (
    <section className="main">
      <ChannelHeader />
      <MessageList />
      <div className="composer-wrap">
        <MessageInput
          placeholder={placeholder}
          showHint
          resetKey={state.currentChannelId}
          onSend={text => sendMessage(state.currentChannelId, text)}
        />
      </div>
    </section>
  );
}

function AppShell() {
  return (
    <div className="app">
      <TeamRail />
      <Sidebar />
      <div className="main-wrap">
        <MainArea />
        <ThreadPanel />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ChatProvider>
      <AppShell />
    </ChatProvider>
  );
}

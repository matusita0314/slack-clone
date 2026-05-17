import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Message, State } from '../types';
import { createInitialState } from '../data';

type ChatAPI = {
  state: State;
  currentChannel: () => State['channels'][number] | undefined;
  selectChannel: (channelId: string) => void;
  toggleSection: (section: 'channels' | 'dms') => void;
  toggleReaction: (channelId: string, messageId: string, emoji: string) => void;
  openThread: (channelId: string, parentId: string) => void;
  closeThread: () => void;
  sendMessage: (channelId: string, text: string) => void;
  sendThreadReply: (channelId: string, parentId: string, text: string) => void;
  findParentMessage: (channelId: string, messageId: string) => { parent: Message; reply: Message | null } | null;
};

const ChatContext = createContext<ChatAPI | null>(null);

function currentTimeString(): string {
  const d = new Date();
  let h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, '0');
  const ap = h >= 12 ? '午後' : '午前';
  h = h % 12; if (h === 0) h = 12;
  return `${ap}${h}:${m}`;
}

function genId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return 'm-' + Math.random().toString(36).slice(2, 10);
}

function findParent(messages: Message[], messageId: string): { parent: Message; reply: Message | null } | null {
  for (const m of messages) {
    if (m.id === messageId) return { parent: m, reply: null };
    const r = m.replies.find(x => x.id === messageId);
    if (r) return { parent: m, reply: r };
  }
  return null;
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() => createInitialState());

  const selectChannel = useCallback((channelId: string) => {
    setState(s => ({ ...s, currentChannelId: channelId, openThreadParentId: null, openThreadChannelId: null }));
  }, []);

  const toggleSection = useCallback((section: 'channels' | 'dms') => {
    setState(s => ({
      ...s,
      collapsedSections: { ...s.collapsedSections, [section]: !s.collapsedSections[section] },
    }));
  }, []);

  const toggleReaction = useCallback((channelId: string, messageId: string, emoji: string) => {
    setState(s => {
      const list = s.messages[channelId];
      if (!list) return s;
      const me = s.currentUserId;

      const updateMessage = (m: Message): Message => {
        const existing = m.reactions.find(r => r.emoji === emoji);
        let reactions: Message['reactions'];
        if (!existing) {
          reactions = [...m.reactions, { emoji, userIds: [me] }];
        } else {
          const has = existing.userIds.includes(me);
          const nextUsers = has
            ? existing.userIds.filter(u => u !== me)
            : [...existing.userIds, me];
          if (nextUsers.length === 0) {
            reactions = m.reactions.filter(r => r !== existing);
          } else {
            reactions = m.reactions.map(r => r === existing ? { ...r, userIds: nextUsers } : r);
          }
        }
        return { ...m, reactions };
      };

      const nextList = list.map(m => {
        if (m.id === messageId) return updateMessage(m);
        if (m.replies.some(r => r.id === messageId)) {
          return {
            ...m,
            replies: m.replies.map(r => r.id === messageId ? updateMessage(r) : r),
          };
        }
        return m;
      });

      return { ...s, messages: { ...s.messages, [channelId]: nextList } };
    });
  }, []);

  const openThread = useCallback((channelId: string, parentId: string) => {
    setState(s => {
      // If clicked on a reply, find its parent in the channel
      const list = s.messages[channelId];
      if (!list) return s;
      const found = findParent(list, parentId);
      const rootId = found ? found.parent.id : parentId;
      return { ...s, openThreadChannelId: channelId, openThreadParentId: rootId };
    });
  }, []);

  const closeThread = useCallback(() => {
    setState(s => ({ ...s, openThreadParentId: null, openThreadChannelId: null }));
  }, []);

  const sendMessage = useCallback((channelId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState(s => {
      const list = s.messages[channelId] || [];
      const newMsg: Message = {
        id: genId(),
        userId: s.currentUserId,
        timestamp: currentTimeString(),
        text: trimmed,
        typed: true,
        reactions: [],
        replies: [],
      };
      return { ...s, messages: { ...s.messages, [channelId]: [...list, newMsg] } };
    });
  }, []);

  const sendThreadReply = useCallback((channelId: string, parentId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState(s => {
      const list = s.messages[channelId];
      if (!list) return s;
      const reply: Message = {
        id: genId(),
        userId: s.currentUserId,
        timestamp: currentTimeString(),
        text: trimmed,
        typed: true,
        reactions: [],
        replies: [],
      };
      const nextList = list.map(m => m.id === parentId ? { ...m, replies: [...m.replies, reply] } : m);
      return { ...s, messages: { ...s.messages, [channelId]: nextList } };
    });
  }, []);

  const findParentMessage = useCallback((channelId: string, messageId: string) => {
    const list = state.messages[channelId];
    if (!list) return null;
    return findParent(list, messageId);
  }, [state.messages]);

  const currentChannel = useCallback(() => {
    return state.channels.find(c => c.id === state.currentChannelId);
  }, [state.channels, state.currentChannelId]);

  const value = useMemo<ChatAPI>(() => ({
    state,
    currentChannel,
    selectChannel,
    toggleSection,
    toggleReaction,
    openThread,
    closeThread,
    sendMessage,
    sendThreadReply,
    findParentMessage,
  }), [state, currentChannel, selectChannel, toggleSection, toggleReaction, openThread, closeThread, sendMessage, sendThreadReply, findParentMessage]);

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatAPI {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}

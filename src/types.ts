export type Reaction = { emoji: string; userIds: string[] };

export type Message = {
  id: string;
  userId: string;
  text: string;
  /** Pre-formatted timestamp string for dummy data; new messages use current time string */
  timestamp: string;
  /** If true, body text is treated as plain text (escaped). If false, HTML entities allowed. */
  typed?: boolean;
  reactions: Reaction[];
  replies: Message[];
};

export type Channel = {
  id: string;
  name: string;
  topic: string;
  type: 'channel' | 'dm';
  /** For DM, the partner user id */
  userId?: string;
  online?: boolean;
};

export type User = {
  id: string;
  name: string;
  color: string;
};

export type CollapsedSections = {
  channels: boolean;
  dms: boolean;
};

export type State = {
  currentChannelId: string;
  openThreadParentId: string | null;
  openThreadChannelId: string | null;
  channels: Channel[];
  messages: Record<string, Message[]>;
  users: Record<string, User>;
  currentUserId: string;
  collapsedSections: CollapsedSections;
};

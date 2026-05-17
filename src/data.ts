import type { Channel, Message, State, User } from './types';

export const USERS: Record<string, User> = {
  you:   { id: 'you',   name: 'You',   color: '#4A154B' },
  alice: { id: 'alice', name: 'Alice', color: '#E01E5A' },
  bob:   { id: 'bob',   name: 'Bob',   color: '#2EB67D' },
  carol: { id: 'carol', name: 'Carol', color: '#ECB22E' },
  dave:  { id: 'dave',  name: 'Dave',  color: '#36C5F0' },
  erin:  { id: 'erin',  name: 'Erin',  color: '#9B51E0' },
  frank: { id: 'frank', name: 'Frank', color: '#1264A3' },
};

export const CHANNELS: Channel[] = [
  { id: 'general', name: 'general', topic: '全社向けのお知らせと雑談',           type: 'channel' },
  { id: 'random',  name: 'random',  topic: '仕事以外の雑談・休憩スペース',       type: 'channel' },
  { id: 'dev',     name: 'dev',     topic: '開発、コードレビュー、デプロイ',     type: 'channel' },
  { id: 'design',  name: 'design',  topic: 'デザインレビューと素材の共有',       type: 'channel' },
  { id: 'dm-alice', name: 'Alice', topic: 'ダイレクトメッセージ', type: 'dm', userId: 'alice', online: true  },
  { id: 'dm-bob',   name: 'Bob',   topic: 'ダイレクトメッセージ', type: 'dm', userId: 'bob',   online: true  },
  { id: 'dm-carol', name: 'Carol', topic: 'ダイレクトメッセージ', type: 'dm', userId: 'carol', online: false },
];

export const EMOJIS = ['\u{1F44D}', '❤️', '\u{1F602}', '\u{1F389}', '\u{1F440}', '\u{1F680}', '\u{1F64F}', '\u{1F525}'];

/* Use simple incrementing IDs for dummy data so it's deterministic. */
let counter = 1;
const nid = () => `m${counter++}`;

type ReplySeed = {
  userId: string;
  timestamp: string;
  text: string;
  reactions?: { emoji: string; userIds: string[] }[];
};

function mk(
  userId: string,
  timestamp: string,
  text: string,
  reactions: { emoji: string; userIds: string[] }[] = [],
  replies: ReplySeed[] = [],
): Message {
  return {
    id: nid(),
    userId,
    timestamp,
    text,
    reactions: reactions.map(r => ({ emoji: r.emoji, userIds: r.userIds.slice() })),
    replies: replies.map(r => ({
      id: nid(),
      userId: r.userId,
      timestamp: r.timestamp,
      text: r.text,
      reactions: (r.reactions || []).map(x => ({ emoji: x.emoji, userIds: x.userIds.slice() })),
      replies: [],
    })),
  };
}

export function createInitialState(): State {
  counter = 1;
  const messages: Record<string, Message[]> = {
    general: [
      mk('alice', '午前9:02', 'みなさんおはよう！\u{1F44B} 新しいSlackワークスペースへようこそ。',
        [{ emoji: '\u{1F44B}', userIds: ['bob','carol','you'] }, { emoji: '\u{1F389}', userIds: ['dave'] }],
        [
          { userId: 'bob',   timestamp: '午前9:05', text: 'おはようAlice！ここで活動できてうれしい \u{1F600}', reactions: [{ emoji: '\u{1F44B}', userIds: ['alice'] }] },
          { userId: 'carol', timestamp: '午前9:07', text: 'おはようチーム！活用していくの楽しみやわ。' },
          { userId: 'alice', timestamp: '午前9:08', text: 'あとでチームの行動規範ドキュメントをここにピン留めしておこう。' },
        ]),
      mk('bob', '午前9:14', 'リマインド：来週火曜10時(JST)に全社MTGあり。カレンダー招待を送るで。',
        [{ emoji: '\u{1F4C5}', userIds: ['alice','carol'] }]),
      mk('carol', '午前9:31', 'オンボーディング資料を更新したから、時間あるときに確認してな。'),
      mk('dave', '午前10:05', '共有：12〜13時の間、メンテでオフィスWi-Fiが不安定になるで。',
        [{ emoji: '\u{1F440}', userIds: ['alice','bob','erin'] }]),
    ],
    random: [
      mk('erin', '午前11:40', 'お昼どうする？ラーメンの気分やわ \u{1F35C}'),
      mk('bob',  '午前11:42', '参加するわ。駅前の新しい店？',
        [{ emoji: '\u{1F35C}', userIds: ['erin','carol'] }]),
      mk('alice','午前11:45', '私も行く！Daveも誘う？'),
      mk('carol','午前11:48', 'お願いします \u{1F60B}'),
    ],
    dev: [
      mk('frank','午後2:10', 'PR #482 のレビューお願いします、手が空いたときにでも \u{1F64F}',
        [{ emoji: '\u{1F440}', userIds: ['alice','bob'] }],
        [
          { userId: 'alice', timestamp: '午後2:12', text: '今見てるで。' },
          { userId: 'frank', timestamp: '午後2:13', text: 'ありがとう！主な懸念は `worker.ts` のリトライロジックや。' },
          { userId: 'bob',   timestamp: '午後2:20', text: '指数バックオフの上限についてコメント残したで。', reactions: [{ emoji: '\u{1F44D}', userIds: ['frank','alice'] }] },
        ]),
      mk('alice','午後2:15', '今確認中。ちょい質問：CIの `node` バージョン上げた？'),
      mk('frank','午後2:18', '上げたで、20.11.0。あと `db/migrate/20260511` にマイグレーションスクリプト追加した。',
        [{ emoji: '\u{1F44D}', userIds: ['alice','bob','dave'] }]),
      mk('bob',  '午後2:30', 'ステージングへのデプロイ完了 ✅ スモークテストも通ったで。',
        [{ emoji: '\u{1F389}', userIds: ['alice','frank','carol','you'] }, { emoji: '\u{1F680}', userIds: ['dave'] }],
        [
          { userId: 'dave', timestamp: '午後2:32', text: 'ええ感じ。ログにエラーは出てへん？' },
          { userId: 'bob',  timestamp: '午後2:33', text: 'クリーンや。レイテンシp99は約180msで先週とほぼ同じ。' },
        ]),
      mk('bob',  '午後2:31', 'ビルドにタグ付けるで。'),
      mk('dave', '午後2:45', 'ええね。明日の朝、本番リリース切るわ。'),
    ],
    design: [
      mk('carol','午後3:01', 'みんな、新ロゴv3を共有フォルダに置いたで。感想ちょうだい。',
        [{ emoji: '❤️', userIds: ['alice','erin'] }]),
      mk('erin', '午後3:08', '新しいマーク好きやわ、ネガティブスペースがかなりすっきりしてる。'),
      mk('alice','午後3:12', '同感。ダーク背景バージョンも見れる？',
        [{ emoji: '\u{1F44D}', userIds: ['carol'] }]),
      mk('carol','午後3:20', '了解、対応するわ \u{1F3A8}'),
    ],
    'dm-alice': [
      mk('alice','昨日', 'ちょっとお願いがあるんやけど \u{1F64F}'),
      mk('you',  '昨日', 'どうしたん？'),
      mk('alice','昨日', 'スタンドアップ前に下書きをレビューしてもらえる？',
        [{ emoji: '\u{1F44D}', userIds: ['you'] }]),
      mk('you',  '昨日', 'ええよ、送って'),
    ],
    'dm-bob': [
      mk('bob', '午前10:02', 'お昼どう？'),
      mk('you', '午前10:03', 'ええね、ラーメン行こか', [{ emoji: '\u{1F35C}', userIds: ['bob'] }]),
    ],
    'dm-carol': [
      mk('carol','午前8:30', 'おはよう！送ってくれたロゴのフィードバック受け取ったで、ありがとう！'),
      mk('you',  '午前8:45', 'いえいえ、ええ感じやと思う'),
      mk('carol','午前8:46', '\u{1F60D}'),
    ],
  };

  return {
    currentChannelId: 'general',
    openThreadParentId: null,
    openThreadChannelId: null,
    channels: CHANNELS,
    messages,
    users: USERS,
    currentUserId: 'you',
    collapsedSections: { channels: false, dms: false },
  };
}

import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

type Props = {
  placeholder: string;
  /** If true, render the smaller toolbar (used inside thread panel) */
  compact?: boolean;
  showHint?: boolean;
  onSend: (text: string) => void;
  /** Reset trigger - change this value to clear textarea (e.g. channel id) */
  resetKey?: string;
};

export function MessageInput({ placeholder, compact = false, showHint = false, onSend, resetKey }: Props) {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setText('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }, [resetKey]);

  // Auto-resize
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 180) + 'px';
  }, [text]);

  const has = text.trim().length > 0;

  function handleSend() {
    if (!has) return;
    onSend(text);
    setText('');
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <>
      <div className="composer">
        <div className="composer-toolbar">
          <button title="太字"><b>B</b></button>
          <button title="斜体"><i>I</i></button>
          <button title="取り消し線"><s>S</s></button>
          <span className="sep" />
          <button title="リンク">🔗</button>
          {!compact && (
            <>
              <button title="番号付きリスト">≡</button>
              <button title="箇条書き">••</button>
              <button title="引用">“</button>
              <span className="sep" />
            </>
          )}
          <button title="コード">{'</>'}</button>
          {!compact && <button title="コードブロック">{'{ }'}</button>}
        </div>
        <textarea
          ref={textareaRef}
          rows={1}
          placeholder={placeholder}
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className="composer-bottom">
          <div className="left">
            <button className="icon" title="添付">➕</button>
            <button className="icon" title="メンション">@</button>
            <button className="icon" title="絵文字">😀</button>
            {!compact && (
              <>
                <button className="icon" title="録音">🎤</button>
                <button className="icon" title="ビデオ">🎥</button>
              </>
            )}
          </div>
          <button className={`send-btn${has ? ' active' : ''}`} onClick={handleSend}>➤</button>
        </div>
      </div>
      {showHint && (
        <div className="hint"><b>Enter</b>で送信、<b>Shift+Enter</b>で改行</div>
      )}
    </>
  );
}

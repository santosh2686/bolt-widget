import { forwardRef, useEffect, useRef, useState } from 'react';
import { Icon } from './icons';

const MAX = 500;

type Voice = 'idle' | 'listening' | 'transcribing' | 'denied';

// Web Speech API (Chrome, Edge, Safari). The mic button is hidden where it isn't supported.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SR: any = typeof window !== 'undefined' && ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

interface Props {
  placeholder: string;
  busy: boolean;
  onSend: (t: string) => void;
  onStop: () => void;
}

export const Composer = forwardRef<HTMLTextAreaElement, Props>(function Composer({ placeholder, busy, onSend, onStop }, ref) {
  const [text, setText] = useState('');
  const [voice, setVoice] = useState<Voice>('idle');
  const local = useRef<HTMLTextAreaElement | null>(null);
  const rec = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any

  // Grow with the text up to the CSS max-height, then scroll inside.
  useEffect(() => {
    const el = local.current;
    if (!el) return;
    el.style.height = 'auto';
    if (text) el.style.height = `${el.scrollHeight}px`; // empty: one line, placeholder ellipsised
  }, [text]);

  useEffect(() => () => rec.current?.abort(), []);

  function submit() {
    if (!text.trim() || busy) return;
    onSend(text);
    setText('');
  }

  function toggleVoice() {
    if (voice === 'listening' || voice === 'transcribing') return rec.current?.stop();
    const r = new SR();
    r.lang = 'en-US';
    r.interimResults = true;
    r.onstart = () => setVoice('listening');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    r.onresult = (e: any) => {
      setVoice('transcribing');
      setText(Array.from(e.results as ArrayLike<{ 0: { transcript: string } }>, (x) => x[0].transcript).join('').slice(0, MAX));
    };
    r.onerror = (e: { error: string }) => setVoice(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'denied' : 'idle');
    r.onend = () => setVoice((v) => (v === 'denied' ? v : 'idle'));
    rec.current = r;
    r.start();
  }

  const near = text.length >= MAX - 50;
  const live = voice === 'listening' || voice === 'transcribing';

  return (
    <div className="composer-wrap">
      <form
        className={'composer' + (live ? ' live' : '')}
        onSubmit={(e) => (e.preventDefault(), submit())}
      >
        <label className="sr" htmlFor="bolt-input">
          Ask Bolt a question
        </label>
        <textarea
          id="bolt-input"
          ref={(el) => {
            local.current = el;
            if (typeof ref === 'function') ref(el);
            else if (ref) ref.current = el;
          }}
          rows={1}
          value={text}
          maxLength={MAX}
          placeholder={live ? 'Listening…' : placeholder}
          aria-describedby={near ? 'bolt-count' : undefined}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) (e.preventDefault(), submit());
          }}
        />
        {SR && !busy && (
          <button
            type="button"
            className={'icon-btn mic' + (live ? ' on' : '')}
            aria-label={live ? 'Stop listening' : 'Ask by voice'}
            aria-pressed={live}
            onClick={toggleVoice}
          >
            <Icon name="mic" />
          </button>
        )}
        {busy ? (
          <button type="button" className="send stop" aria-label="Stop answer" onClick={onStop}>
            <Icon name="stop" />
          </button>
        ) : (
          <button type="submit" className="send" aria-label="Send" disabled={!text.trim()}>
            <Icon name="send" />
          </button>
        )}
      </form>
      <div className="composer-meta" aria-live="polite">
        {voice === 'listening' && <span className="voice-state">Listening… speak your question</span>}
        {voice === 'transcribing' && <span className="voice-state">Transcribing…</span>}
        {voice === 'denied' && (
          <span className="voice-denied">
            Microphone access is blocked. Allow it in your browser settings, or type your question.
            <button type="button" className="link-btn" onClick={() => setVoice('idle')}>
              Dismiss
            </button>
          </span>
        )}
        {near && (
          <span id="bolt-count" className={'count' + (text.length >= MAX ? ' max' : '')}>
            {text.length >= MAX ? `Limit reached: ${MAX} characters` : `${text.length}/${MAX}`}
          </span>
        )}
      </div>
    </div>
  );
});

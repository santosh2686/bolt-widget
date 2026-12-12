import { forwardRef, useEffect, useRef, useState } from 'react';
import { cx } from '../../lib/cx';
import { Button } from '../../components/Button';
import { IconButton } from '../../components/IconButton';
import { TextField, type FieldElement } from '../../components/TextField';

export const MAX = 500;

type Voice = 'idle' | 'listening' | 'transcribing' | 'denied';

// Web Speech API (Chrome, Edge, Safari). The mic button is hidden where it isn't supported.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const speech = (): any => typeof window !== 'undefined' && ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

interface Props {
  placeholder: string;
  busy: boolean; // an answer is on its way: Send becomes Stop
  onSend: (text: string) => void;
  onStop: () => void;
}

// The message box: grows with the text, sends on Enter, takes voice input and counts down to the limit.
export const Composer = forwardRef<FieldElement, Props>(function Composer({ placeholder, busy, onSend, onStop }, ref) {
  const [text, setText] = useState('');
  const [voice, setVoice] = useState<Voice>('idle');
  const rec = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const SR = speech();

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
      <form onSubmit={(e) => (e.preventDefault(), submit())}>
        <TextField
          ref={ref}
          id="bolt-input"
          label="Ask Bolt a question"
          multiline
          className="composer"
          highlighted={live}
          value={text}
          onValueChange={setText}
          maxLength={MAX}
          placeholder={live ? 'Listening…' : placeholder}
          aria-describedby={near ? 'bolt-count' : undefined}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) (e.preventDefault(), submit());
          }}
          trailing={
            <>
              {SR && !busy && <IconButton icon="mic" className="mic" label={live ? 'Stop listening' : 'Ask by voice'} pressed={live} onClick={toggleVoice} />}
              {busy ? (
                <IconButton icon="stop" variant="inverse" label="Stop answer" onClick={onStop} />
              ) : (
                <IconButton icon="send" variant="primary" type="submit" label="Send" disabled={!text.trim()} />
              )}
            </>
          }
        />
      </form>
      <div className="composer-meta" aria-live="polite">
        {voice === 'listening' && <span className="voice-state">Listening… speak your question</span>}
        {voice === 'transcribing' && <span className="voice-state">Transcribing…</span>}
        {voice === 'denied' && (
          <span className="voice-denied">
            Microphone access is blocked. Allow it in your browser settings, or type your question.
            <Button variant="link" onClick={() => setVoice('idle')}>
              Dismiss
            </Button>
          </span>
        )}
        {near && (
          <span id="bolt-count" className={cx('count', text.length >= MAX && 'max')}>
            {text.length >= MAX ? `Limit reached: ${MAX} characters` : `${text.length}/${MAX}`}
          </span>
        )}
      </div>
    </div>
  );
});

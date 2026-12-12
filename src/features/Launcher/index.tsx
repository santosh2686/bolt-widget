import { forwardRef } from 'react';
import { Icon } from '../../components/Icon';
import { IconButton } from '../../components/IconButton';

interface Props {
  label: string; // accessible name of the launcher
  nudge: string | null; // nudge bubble text, or null when it's hidden
  unread: boolean; // an answer arrived while the panel was minimised
  onOpen: () => void;
  onDismissNudge: () => void;
}

// Figma "1 · Corner bot": nudge bubble above a round launcher.
export const Launcher = forwardRef<HTMLButtonElement, Props>(function Launcher({ label, nudge, unread, onOpen, onDismissNudge }, ref) {
  return (
    <div className="launcher-wrap">
      {nudge && (
        <div className="nudge" role="note">
          <button type="button" className="nudge-text" onClick={onOpen}>
            {nudge}
          </button>
          <IconButton variant="subtle" icon="close" label="Dismiss" className="nudge-x" onClick={onDismissNudge} />
        </div>
      )}
      <button ref={ref} type="button" className="launcher" aria-label={label} aria-expanded={false} aria-controls="bolt-panel" onClick={onOpen}>
        <Icon name="bolt" />
        {unread && <span className="unread" aria-label="New answer" />}
      </button>
    </div>
  );
});

import { cx } from '../../lib/cx';
import { IconButton } from '../../components/IconButton';
import { Text } from '../../components/Text';
import { Brand } from '../Brand';

export type Layout = 'small' | 'large' | 'mobile';

interface Props {
  layout: Layout;
  view: 'chat' | 'history'; // small panel and mobile only
  title?: string; // large panel: the open chat's title
  subtitle: string;
  onBack: () => void;
  onChats: () => void;
  onToggleSize: () => void;
  onMinimise: () => void;
  onClose: () => void;
}

// Window controls per size (Figma): small = Chats, Expand, Close; large = Collapse, Minimise, Close; mobile = Chats, Minimise, Close.
export function PanelHeader({ layout, view, title, subtitle, onBack, onChats, onToggleSize, onMinimise, onClose }: Props) {
  const large = layout === 'large';
  const mobile = layout === 'mobile';
  const history = !large && view === 'history';

  return (
    <header className={cx('head', large && !title && 'bare')}>
      {history ? (
        <>
          <IconButton icon="back" label="Back to chat" onClick={onBack} />
          <Text as="h2" variant="subheading">
            Chats
          </Text>
        </>
      ) : large ? (
        title && (
          <Text as="h2" variant="subheading" truncate className="chat-title">
            {title}
          </Text>
        )
      ) : (
        <Brand subtitle={subtitle} />
      )}
      <div className="head-actions">
        {!large && !history && <IconButton icon="chats" label="Chats" onClick={onChats} />}
        {!mobile && <IconButton icon={large ? 'collapse' : 'expand'} label={large ? 'Collapse' : 'Expand'} onClick={onToggleSize} />}
        {/* Figma: the small panel has no Minimise button (Esc still minimises) */}
        {(large || mobile) && <IconButton icon="minimise" label="Minimise" onClick={onMinimise} />}
        <IconButton icon="close" label="Close" onClick={onClose} />
      </div>
    </header>
  );
}

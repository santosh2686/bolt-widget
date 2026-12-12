import type { Source } from '../../types';
import { cx } from '../../lib/cx';
import { ExternalLink } from '../../components/ExternalLink';
import { Icon } from '../../components/Icon';
import { Text } from '../../components/Text';

interface Props {
  sources: Source[];
  open: boolean;
  onToggle: () => void;
  flash: number | null; // source to highlight after its citation was clicked
}

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });

// Collapsible list of the pages an answer was built from.
export function Sources({ sources, open, onToggle, flash }: Props) {
  return (
    <div className="sources">
      <button type="button" className="sources-toggle" aria-expanded={open} onClick={onToggle}>
        <span>Sources ({sources.length})</span>
        <Icon name="chevron" className={cx(open && 'flip')} />
      </button>
      {open && (
        <ol className="source-list">
          {sources.map((s) => (
            <li key={s.n} className={cx('source', flash === s.n && 'flash')} data-source={s.n} tabIndex={-1}>
              <div className="source-top">
                <span className="source-n" aria-label={`Source ${s.n}`}>
                  {s.n}
                </span>
                <ExternalLink href={s.url} className="source-title" showIcon={false}>
                  {s.title}
                </ExternalLink>
                <span className="badge">{s.type}</span>
              </div>
              <Text as="div" variant="caption" tone="muted">
                {s.path}
              </Text>
              <p className="source-excerpt">"{s.excerpt}"</p>
              <Text as="div" variant="caption" tone="muted">
                Retrieved {fmtDate(s.retrieved)}
              </Text>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

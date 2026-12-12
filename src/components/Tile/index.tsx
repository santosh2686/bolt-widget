import { Icon, type IconName } from '../Icon';

// 36px tinted square holding an accent icon (starter cards, contact card).
export function Tile({ icon }: { icon: IconName }) {
  return (
    <span className="tile" aria-hidden="true">
      <Icon name={icon} />
    </span>
  );
}

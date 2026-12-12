import type { Contact } from '../../types';
import { telHref } from '../../lib/format';
import { Text } from '../../components/Text';
import { Tile } from '../../components/Tile';

// A department's phone, email and hours (Figma contact card).
export function ContactCard({ c }: { c: Contact }) {
  return (
    <div className="contact">
      <Tile icon="phone" />
      <div className="contact-body">
        <Text as="h4" variant="button" className="contact-dept">
          {c.dept}
        </Text>
        {c.phone && (
          <a className="contact-line" href={telHref(c.phone)}>
            {c.phone}
          </a>
        )}
        {c.email && (
          <a className="contact-line" href={`mailto:${c.email}`}>
            {c.email}
          </a>
        )}
        {c.hours && <div className="contact-line">{c.hours}</div>}
      </div>
    </div>
  );
}

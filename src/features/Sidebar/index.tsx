import type { ReactNode } from 'react';
import { Button } from '../../components/Button';
import { Brand } from '../Brand';

// Large panel only (Figma 3a/3b): brand, New chat, then the chat history passed as children.
export function Sidebar({ subtitle, onNewChat, children }: { subtitle: string; onNewChat: () => void; children: ReactNode }) {
  return (
    <aside className="sidebar" aria-label="Chats">
      <Brand subtitle={subtitle} size="md" />
      <Button icon="plus" block onClick={onNewChat}>
        New chat
      </Button>
      {children}
    </aside>
  );
}

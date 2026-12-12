import { createRef, useState } from 'react';
import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TextField, type FieldElement } from '.';

function Controlled(props: { multiline?: boolean }) {
  const [v, setV] = useState('');
  return <TextField id="f" label="Search chats" value={v} onValueChange={setV} icon="search" {...props} />;
}

describe('TextField', () => {
  it('is a labelled input that reports its value', async () => {
    render(<Controlled />);
    const input = screen.getByRole('textbox', { name: 'Search chats' });
    expect(input.tagName).toBe('INPUT');
    await userEvent.type(input, 'permit');
    expect(input).toHaveValue('permit');
    expect(input.closest('.field')!.querySelector('svg')).toBeInTheDocument();
  });

  it('renders a textarea when multiline', () => {
    render(<Controlled multiline />);
    const box = screen.getByRole('textbox', { name: 'Search chats' });
    expect(box.tagName).toBe('TEXTAREA');
    expect(box.closest('.field')).toHaveClass('field--multiline');
  });

  it('shows trailing content and the highlighted state, and forwards its ref', () => {
    const ref = createRef<FieldElement>();
    render(<TextField ref={ref} id="g" label="Ask" value="" onValueChange={() => {}} highlighted trailing={<button type="button">Send</button>} />);
    expect(screen.getByRole('button', { name: 'Send' })).toBeInTheDocument();
    expect(ref.current).toBe(screen.getByRole('textbox', { name: 'Ask' }));
    expect(ref.current!.closest('.field')).toHaveClass('is-highlighted');
  });
});

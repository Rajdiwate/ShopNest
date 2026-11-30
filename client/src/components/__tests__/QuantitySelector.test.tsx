import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuantitySelector } from '../molecules/QuantitySelector';

describe('QuantitySelector', () => {
  it('stays within its bounds', async () => {
    const onChange = vi.fn();
    render(<QuantitySelector value={3} max={3} onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Increase quantity' })).toHaveProperty('disabled', true);
    await userEvent.click(screen.getByRole('button', { name: 'Decrease quantity' }));
    expect(onChange).toHaveBeenCalledWith(2);
  });
});

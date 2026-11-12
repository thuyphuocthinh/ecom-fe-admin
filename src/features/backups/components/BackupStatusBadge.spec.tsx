import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BackupStatusBadge } from './BackupStatusBadge';

describe('BackupStatusBadge', () => {
  it('renders IN_PROGRESS badge with spinner and correct label', () => {
    render(<BackupStatusBadge status="IN_PROGRESS" />);
    expect(screen.getByText('Đang sao lưu')).toBeDefined();
  });

  it('renders COMPLETED badge with check icon and label', () => {
    render(<BackupStatusBadge status="COMPLETED" />);
    expect(screen.getByText('Hoàn tất')).toBeDefined();
  });

  it('renders FAILED badge with error label', () => {
    render(<BackupStatusBadge status="FAILED" errorMessage="Dump failed" />);
    expect(screen.getByText('Thất bại')).toBeDefined();
  });
});

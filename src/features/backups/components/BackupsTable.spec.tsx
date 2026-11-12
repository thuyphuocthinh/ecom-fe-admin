import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BackupsTable } from './BackupsTable';
import type { DatabaseBackup } from '../types/backup.types';

describe('BackupsTable', () => {
  const mockBackups: DatabaseBackup[] = [
    {
      id: 'bck-01',
      filename: 'backup-20261112.dump',
      fileSizeBytes: '52428800', // 50 MB
      checksum: 'd41d8cd98f00b204e9800998ecf8427e',
      status: 'COMPLETED',
      triggerType: 'MANUAL',
      storageDriver: 'r2',
      errorMessage: null,
      createdById: 'user-1',
      notes: 'Ghi chú test',
      createdAt: '2026-11-12T12:00:00.000Z',
      completedAt: '2026-11-12T12:01:00.000Z',
    },
    {
      id: 'bck-02',
      filename: 'backup-running.dump',
      fileSizeBytes: '0',
      checksum: null,
      status: 'IN_PROGRESS',
      triggerType: 'SCHEDULED',
      storageDriver: 'r2',
      errorMessage: null,
      createdById: null,
      notes: null,
      createdAt: '2026-11-12T12:05:00.000Z',
      completedAt: null,
    },
  ];

  it('renders table headers and items correctly', () => {
    render(
      <BackupsTable
        items={mockBackups}
        page={1}
        limit={10}
        total={2}
        onPageChange={vi.fn()}
        onDownload={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    expect(screen.getByText('Tên file (.dump)')).toBeDefined();
    expect(screen.getByText('backup-20261112.dump')).toBeDefined();
    expect(screen.getByText('50.0 MB')).toBeDefined();
    expect(screen.getByText('Thủ công')).toBeDefined();
    expect(screen.getByText('Hoàn tất')).toBeDefined();
    expect(screen.getByText('Đang sao lưu')).toBeDefined();
  });

  it('calls onDownload when Download button is clicked for completed backup', () => {
    const downloadSpy = vi.fn();
    render(
      <BackupsTable
        items={mockBackups}
        page={1}
        limit={10}
        total={2}
        onPageChange={vi.fn()}
        onDownload={downloadSpy}
        onDelete={vi.fn()}
      />
    );

    const downloadButtons = screen.getAllByTitle('Tải xuống file .dump');
    expect(downloadButtons).toHaveLength(1);
    fireEvent.click(downloadButtons[0]);
    expect(downloadSpy).toHaveBeenCalledWith('bck-01');
  });

  it('disables Delete button for IN_PROGRESS backup', () => {
    render(
      <BackupsTable
        items={mockBackups}
        page={1}
        limit={10}
        total={2}
        onPageChange={vi.fn()}
        onDownload={vi.fn()}
        onDelete={vi.fn()}
      />
    );

    const disabledDeleteButtons = screen.getAllByTitle('Không thể xóa khi đang sao lưu');
    expect(disabledDeleteButtons).toHaveLength(1);
  });
});

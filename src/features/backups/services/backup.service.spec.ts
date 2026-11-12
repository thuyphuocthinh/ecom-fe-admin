import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api } from '@/libs/api';
import { backupService } from './backup.service';
import type { DatabaseBackup } from '../types/backup.types';

describe('backupService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  const sampleBackup: DatabaseBackup = {
    id: 'bck-100',
    filename: 'test.dump',
    fileSizeBytes: '2048',
    checksum: 'abc123sha',
    status: 'COMPLETED',
    triggerType: 'SCHEDULED',
    storageDriver: 'r2',
    errorMessage: null,
    createdById: null,
    notes: null,
    createdAt: '2026-11-12T02:00:00.000Z',
    completedAt: '2026-11-12T02:00:30.000Z',
  };

  it('getBackups: calls api.get with mapped parameters', async () => {
    const getSpy = vi.spyOn(api, 'get').mockResolvedValueOnce({
      data: [sampleBackup],
      meta: { page: 2, limit: 5, total: 12, totalPages: 3, hasMore: true },
      replayed: false,
    });

    const result = await backupService.getBackups({
      page: 2,
      limit: 5,
      status: 'COMPLETED',
      triggerType: 'SCHEDULED',
    });

    expect(getSpy).toHaveBeenCalledWith('/admin/backups', {
      query: {
        page: 2,
        limit: 5,
        status: 'COMPLETED',
        triggerType: 'SCHEDULED',
      },
    });
    expect(result.page).toBe(2);
    expect(result.limit).toBe(5);
    expect(result.total).toBe(12);
  });

  it('triggerBackup: trims whitespace from notes', async () => {
    const postSpy = vi.spyOn(api, 'post').mockResolvedValueOnce({
      data: { backupId: 'b-1', filename: 'f.dump', status: 'IN_PROGRESS' },
      replayed: false,
    });

    await backupService.triggerBackup({ notes: '  spaced notes   ' });

    expect(postSpy).toHaveBeenCalledWith('/admin/backups', {
      body: { notes: 'spaced notes' },
    });
  });

  it('getDownloadUrl: requests download url for specific backup id', async () => {
    const getSpy = vi.spyOn(api, 'get').mockResolvedValueOnce({
      data: {
        downloadUrl: 'https://signed.url',
        filename: 'f.dump',
        fileSizeBytes: '100',
        expiresInSeconds: 900,
      },
      replayed: false,
    });

    const res = await backupService.getDownloadUrl('b-1');

    expect(getSpy).toHaveBeenCalledWith('/admin/backups/{id}/download-url', {
      params: { id: 'b-1' },
    });
    expect(res.downloadUrl).toBe('https://signed.url');
  });

  it('downloadBackup: fetches blob and triggers link download', async () => {
    vi.spyOn(api, 'get').mockResolvedValueOnce({
      data: {
        downloadUrl: '/api/v1/admin/backups/b-1/file',
        filename: 'f.dump',
        fileSizeBytes: '100',
        expiresInSeconds: 900,
      },
      replayed: false,
    });

    const mockBlob = new Blob(['dump-binary'], { type: 'application/octet-stream' });
    globalThis.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      blob: vi.fn().mockResolvedValueOnce(mockBlob),
    } as any);

    const createObjectURLMock = vi.fn().mockReturnValue('blob:http://localhost/123');
    const revokeObjectURLMock = vi.fn();
    window.URL.createObjectURL = createObjectURLMock;
    window.URL.revokeObjectURL = revokeObjectURLMock;

    const res = await backupService.downloadBackup('b-1');

    expect(globalThis.fetch).toHaveBeenCalledWith('/api/v1/admin/backups/b-1/file', expect.objectContaining({
      method: 'GET',
    }));
    expect(createObjectURLMock).toHaveBeenCalledWith(mockBlob);
    expect(res.filename).toBe('f.dump');
  });

  it('deleteBackup: sends DELETE request with id', async () => {
    const delSpy = vi.spyOn(api, 'delete').mockResolvedValueOnce({
      data: undefined,
      replayed: false,
    });

    await backupService.deleteBackup('b-1');

    expect(delSpy).toHaveBeenCalledWith('/admin/backups/{id}', {
      params: { id: 'b-1' },
    });
  });
});

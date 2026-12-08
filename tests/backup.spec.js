import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('exports a portable backup and imports it without overwriting local tasks', async ({ page, browser }) => {
  await page.addInitScript(() => {
    localStorage.setItem('my-tasks', JSON.stringify([
      { id: 'same-id', title: 'Tên trên bản sao', status: 'TODO' },
      { id: 'new-id', title: 'Công việc từ bản sao', deadline: '2028-02-29', status: 'IN_PROGRESS', priority: 'HIGH' },
    ]));
  });
  await page.goto('/');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Xuất JSON' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('task-manager-backup.json');
  const backup = await readFile(await download.path());
  expect(JSON.parse(backup.toString())).toHaveLength(2);

  const destination = await browser.newPage();
  try {
    await destination.addInitScript(() => {
      if (localStorage.getItem('my-tasks') === null) {
        localStorage.setItem('my-tasks', JSON.stringify([
          { id: 'same-id', title: 'Tên trên máy hiện tại', status: 'DONE' },
        ]));
      }
    });
    await destination.goto(new URL('/', page.url()).href);
    const fileInput = destination.getByLabel('Nhập JSON');
    await fileInput.setInputFiles({
      name: 'invalid.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify([
        { id: 'bad', title: 'Không hợp lệ', status: 'TODO', deadline: '2027-02-29' },
      ])),
    });
    await expect(destination.getByText('Không thể nhập bản sao lưu')).toBeVisible();
    await destination.getByRole('button', { name: 'Đóng', exact: true }).click();
    await expect(destination.getByRole('heading', { name: 'Không hợp lệ' })).toHaveCount(0);

    await fileInput.setInputFiles({
      name: download.suggestedFilename(),
      mimeType: 'application/json',
      buffer: backup,
    });
    await expect(destination.getByText('Đã nhập bản sao lưu')).toBeVisible();
    await destination.getByRole('button', { name: 'Đóng', exact: true }).click();
    await destination.reload();
    await expect(destination.getByRole('heading', { name: 'Công việc từ bản sao' })).toBeVisible();
    await expect(destination.getByRole('heading', { name: 'Tên trên máy hiện tại' })).toBeVisible();
    await expect(destination.getByRole('heading', { name: 'Tên trên bản sao' })).toHaveCount(0);
  } finally {
    await destination.close();
  }
});

import { expect, test } from '@playwright/test';

const legacyTask = { id: 'legacy', title: 'Công việc cũ', status: 'TODO', deadline: '2026-12-07' };

function seedTasks(page, tasks) {
  return page.addInitScript(initialTasks => {
    if (localStorage.getItem('my-tasks') === null) {
      localStorage.setItem('my-tasks', JSON.stringify(initialTasks));
    }
  }, tasks);
}

test('edits a legacy task, filters it, restores it after reload and deletes it', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-09T01:00:00Z'));
  await seedTasks(page, [legacyTask]);
  await page.goto('/');
  await page.getByRole('combobox', { name: 'Lọc theo hạn chót' }).selectOption('OVERDUE');
  await expect(page.getByRole('heading', { name: legacyTask.title })).toBeVisible();

  await page.getByRole('button', { name: 'Sửa công việc' }).click();
  const editor = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Sửa công việc', exact: true }) });
  await expect(editor.getByLabel('Hạn chót')).toHaveValue(legacyTask.deadline);
  await editor.getByLabel('Tên công việc').fill('Tên bỏ qua');
  await editor.getByRole('button', { name: 'Hủy', exact: true }).click();
  await expect(page.getByRole('heading', { name: legacyTask.title })).toBeVisible();

  await page.getByRole('button', { name: 'Sửa công việc' }).click();
  await editor.getByLabel('Tên công việc').fill('Công việc đã sửa');
  await editor.getByLabel('Độ ưu tiên').selectOption('HIGH');
  await editor.getByRole('button', { name: 'Bỏ hạn chót' }).click();
  await editor.getByRole('button', { name: 'Lưu thay đổi' }).click();

  await expect(page.getByText('Không tìm thấy công việc phù hợp.')).toBeVisible();
  await page.getByRole('combobox', { name: 'Lọc theo hạn chót' }).selectOption('NONE');
  await page.getByRole('combobox', { name: 'Lọc theo độ ưu tiên' }).selectOption('HIGH');
  await expect(page.getByRole('heading', { name: 'Công việc đã sửa' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Trạng thái của Công việc đã sửa' }).selectOption('DONE');
  await page.reload();
  await expect(page.getByRole('combobox', { name: 'Trạng thái của Công việc đã sửa' })).toHaveValue('DONE');

  await page.getByRole('button', { name: 'Xóa công việc' }).click();
  await page.getByRole('button', { name: 'Đúng, xóa nó!' }).click();
  await expect(page.getByText('Chưa có công việc nào!')).toBeVisible();
});

for (const [timezoneId, localDate] of [
  ['Asia/Ho_Chi_Minh', '2026-12-09'],
  ['America/Los_Angeles', '2026-12-08'],
]) {
  test.describe(timezoneId, () => {
    test.use({ timezoneId });

    test('uses the local date for the deadline and today filter', async ({ page }) => {
      await page.clock.setFixedTime(new Date('2026-12-09T01:00:00Z'));
      await page.goto('/');
      await page.getByLabel('Tên công việc').fill('Hoàn thành hôm nay');
      const deadline = page.locator('input[type="date"]');
      await expect(deadline).toHaveAttribute('min', localDate);
      await deadline.fill(localDate);
      await page.getByRole('button', { name: 'Thêm công việc', exact: true }).click();
      await page.getByRole('combobox', { name: 'Lọc theo hạn chót' }).selectOption('TODAY');
      await expect(page.getByRole('heading', { name: 'Hoàn thành hôm nay' })).toBeVisible();
      await page.getByRole('combobox', { name: 'Lọc theo hạn chót' }).selectOption('OVERDUE');
      await expect(page.getByRole('heading', { name: 'Hoàn thành hôm nay' })).toHaveCount(0);

      await page.getByLabel('Tên công việc').fill('Không có hạn chót');
      await page.getByRole('button', { name: 'Thêm công việc', exact: true }).click();
      await page.getByRole('button', { name: 'Có, cứ lưu!' }).click();
      await page.getByRole('combobox', { name: 'Lọc theo hạn chót' }).selectOption('NONE');
      await expect(page.getByRole('heading', { name: 'Không có hạn chót' })).toBeVisible();
    });
  });
}

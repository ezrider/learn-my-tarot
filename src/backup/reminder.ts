import { getMeta, setMeta } from '../db/repo'

export const REMINDER_DAYS = 14
const DAY = 86_400_000

export function needsBackupReminder(lastExportAt: number | undefined, firstUseAt: number, now: number): boolean {
  return now - (lastExportAt ?? firstUseAt) > REMINDER_DAYS * DAY
}

export async function requestPersistence(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false
  } catch {
    return false
  }
}

/** Run once at startup: remember first use and ask the browser to keep our data. */
export async function initStorage(now = Date.now()): Promise<void> {
  if ((await getMeta('firstUseAt')) === undefined) await setMeta('firstUseAt', now)
  await requestPersistence()
}

/** Should Home show the backup banner? Dismissing hides it for 3 days. */
export async function shouldShowReminder(now = Date.now()): Promise<boolean> {
  const first = await getMeta('firstUseAt')
  if (first === undefined) return false
  const dismissed = await getMeta('reminderDismissedAt')
  if (dismissed !== undefined && now - dismissed < 3 * DAY) return false
  return needsBackupReminder(await getMeta('lastExportAt'), first, now)
}

export const USTA_DEFTERI_STORAGE_KEY = "usta-defteri-data-v1";
export const USTA_DEFTERI_BACKUP_META_KEY = "usta-defteri-backup-meta-v1";

export function getLocalStorageUsageBytes() {
  if (typeof window === "undefined") return 0;
  return window.localStorage.getItem(USTA_DEFTERI_STORAGE_KEY)?.length ?? 0;
}

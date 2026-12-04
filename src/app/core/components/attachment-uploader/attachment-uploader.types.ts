export interface AttachmentItem {
  id: string;
  name: string;
  /** Ukuran dalam byte. */
  size: number;
  /** File asli untuk item baru; tidak ada untuk lampiran yang sudah ada di server. */
  file?: File;
  uploadedAt?: Date;
  /** Teks status, mis. `Ready`, `Verified`. */
  status?: string;
  /** Badge metadata opsional, mis. `SHA-256 Verified`. */
  badges?: string[];
}
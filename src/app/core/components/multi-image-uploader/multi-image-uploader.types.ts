export type ImageStatus = 'pending' | 'uploading' | 'uploaded' | 'error';

export interface ImageItem {
  id: string;
  name: string;
  /** URL server (item eksisting) atau blob URL (item lokal baru). */
  url: string;
  file?: File;
  size?: number;
  mimeType?: string;
  isPrimary?: boolean;
  status?: ImageStatus;
  /** 0–100, dipakai saat status 'uploading'. */
  progress?: number;
}

export interface MultiImageUploaderConfig {
  multiple?: boolean;
  maxFiles?: number;
  /** Dalam byte. */
  maxFileSize?: number;
  /** Format atribut accept, mis. 'image/jpeg,image/png'. */
  accept?: string;
  disabled?: boolean;
  readonly?: boolean;
  sortable?: boolean;
  showPreview?: boolean;
  showPrimaryAction?: boolean;
  /**
   * true: gambar pertama selalu primary (ikut berubah saat reorder/hapus),
   * pilihan primary manual dinonaktifkan. false: primary dipilih eksplisit dan tidak berubah saat reorder.
   */
  primaryFollowsOrder?: boolean;
}

export const DEFAULT_MULTI_IMAGE_CONFIG: Required<MultiImageUploaderConfig> = {
  multiple: true,
  maxFiles: 10,
  maxFileSize: 5 * 1024 * 1024,
  accept: 'image/jpeg,image/png,image/webp,image/gif',
  disabled: false,
  readonly: false,
  sortable: true,
  showPreview: true,
  showPrimaryAction: true,
  primaryFollowsOrder: false,
};

export const DEFAULT_ALLOWED_EXTENSIONS = [
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.ppt',
  '.pptx',
  '.csv',
  '.txt',
  '.zip',
];

/** MIME yang wajar per ekstensi dokumen umum. Ekstensi di luar peta ini tidak dicek MIME-nya. */
const MIME_BY_EXTENSION: Record<string, string[]> = {
  '.pdf': ['application/pdf'],
  '.doc': ['application/msword'],
  '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  '.xls': ['application/vnd.ms-excel'],
  '.xlsx': ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  '.ppt': ['application/vnd.ms-powerpoint'],
  '.pptx': ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
  '.csv': ['text/csv', 'application/vnd.ms-excel'],
  '.txt': ['text/plain'],
  '.zip': ['application/zip', 'application/x-zip-compressed'],
};

const LABEL_BY_EXTENSION: Record<string, string> = {
  '.pdf': 'PDF',
  '.doc': 'Word',
  '.docx': 'Word',
  '.xls': 'Excel',
  '.xlsx': 'Excel',
  '.ppt': 'PPT',
  '.pptx': 'PPT',
  '.csv': 'CSV',
  '.txt': 'TXT',
  '.zip': 'ZIP',
};

export interface FileRules {
  allowedExtensions: string[];
  allowedMimeTypes: string[];
  maxSizeMb: number;
}

export interface FileRejection {
  key: 'fileType' | 'maxSize';
  message: string;
}

export function getExtension(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  return dot === -1 ? '' : fileName.slice(dot).toLowerCase();
}

export function getFileTypeLabel(fileName: string): string {
  const ext = getExtension(fileName);
  return LABEL_BY_EXTENSION[ext] ?? (ext ? ext.slice(1).toUpperCase() : 'FILE');
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function isSameFile(a: File, b: File): boolean {
  return a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;
}

/** Mengembalikan alasan penolakan, atau null jika file lolos. */
export function validateFile(file: File, rules: FileRules): FileRejection | null {
  const allowed = rules.allowedExtensions.map((e) => e.toLowerCase());
  const ext = getExtension(file.name);

  if (!allowed.includes(ext) || !isMimeAllowed(file, ext, rules.allowedMimeTypes)) {
    return {
      key: 'fileType',
      message: `${file.name}: tipe file tidak diizinkan (hanya ${allowed.join(', ')}).`,
    };
  }
  if (file.size > rules.maxSizeMb * 1024 * 1024) {
    return {
      key: 'maxSize',
      message: `${file.name}: ukuran ${formatFileSize(file.size)} melebihi batas ${rules.maxSizeMb} MB.`,
    };
  }
  return null;
}

function isMimeAllowed(file: File, ext: string, customMimeTypes: string[]): boolean {
  if (!file.type) return true;
  if (customMimeTypes.length) return customMimeTypes.includes(file.type);
  const expected = MIME_BY_EXTENSION[ext];
  return !expected || expected.includes(file.type);
}
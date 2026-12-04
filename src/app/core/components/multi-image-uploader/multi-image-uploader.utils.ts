import { ImageItem } from './multi-image-uploader.types';

/**
 * Seluruh aturan primary ada di sini agar state tidak pernah inkonsisten:
 * selalu tepat satu primary jika daftar tidak kosong.
 */
export function normalizePrimary(images: ImageItem[], followOrder: boolean): ImageItem[] {
  if (!images.length) return images;
  const primaryId = followOrder
    ? images[0].id
    : (images.find((i) => i.isPrimary) ?? images[0]).id;
  return images.map((i) => (!!i.isPrimary === (i.id === primaryId) ? i : { ...i, isPrimary: i.id === primaryId }));
}

export function setPrimary(images: ImageItem[], id: string): ImageItem[] {
  return images.map((i) => ({ ...i, isPrimary: i.id === id }));
}

/** Menghapus item; jika yang dihapus primary, item berikutnya (atau terakhir) menjadi primary. */
export function removeImage(images: ImageItem[], id: string): ImageItem[] {
  const index = images.findIndex((i) => i.id === id);
  if (index === -1) return images;
  const rest = images.filter((i) => i.id !== id);
  if (!images[index].isPrimary || !rest.length) return rest;
  return setPrimary(rest, rest[Math.min(index, rest.length - 1)].id);
}

/** Cocokkan file dengan format atribut accept: MIME, `image/*`, atau `.ext`. */
export function matchesAccept(file: File, accept: string): boolean {
  const tokens = accept
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (!tokens.length) return true;
  const name = file.name.toLowerCase();
  return tokens.some((t) =>
    t.startsWith('.')
      ? name.endsWith(t)
      : t.endsWith('/*')
        ? file.type.startsWith(t.slice(0, -1))
        : file.type === t,
  );
}

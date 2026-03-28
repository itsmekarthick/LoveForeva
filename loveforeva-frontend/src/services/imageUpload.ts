import apiv2 from './apiv2';

/**
 * Upload a single image file via backend to Supabase Storage.
 * Returns the full public URL.
 */
export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiv2.post('/media/upload', formData, {
    headers: { 'Content-Type': undefined },
  });

  return response.data.url;
}

/**
 * Upload multiple image files. Returns array of public URLs.
 */
export async function uploadImages(files: File[]): Promise<string[]> {
  const results = await Promise.all(files.map(uploadImage));
  return results;
}

/**
 * Resolve an image URL for display.
 * Supabase URLs are already full https:// URLs, so just pass through.
 */
export function getImageUrl(path: string): string {
  if (!path) return '';
  return path;
}

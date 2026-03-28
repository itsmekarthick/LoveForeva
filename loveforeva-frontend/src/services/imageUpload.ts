import apiv2 from './apiv2';

/**
 * Upload a single image file to the backend.
 * Returns the URL path (e.g. /uploads/abc123.jpg)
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
 * Upload multiple image files. Returns array of URL paths.
 */
export async function uploadImages(files: File[]): Promise<string[]> {
  const results = await Promise.all(files.map(uploadImage));
  return results;
}

/**
 * Convert a relative upload path to a full URL for display.
 * e.g. /uploads/abc.jpg -> http://localhost:8000/uploads/abc.jpg
 */
export function getImageUrl(path: string): string {
  if (!path) return '';
  if (path.startsWith('http') || path.startsWith('blob:')) return path;
  const baseUrl = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1').replace('/api/v1', '');
  return `${baseUrl}${path}`;
}

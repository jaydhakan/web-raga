// Videos are not bundled or committed — they live on the media host (see README > Media).
// Unset VITE_MEDIA_BASE_URL serves them from this site's own /media folder.
const mediaBase = (import.meta.env.VITE_MEDIA_BASE_URL || '/media').replace(/\/+$/, '');

export const mediaUrl = (path: string) => `${mediaBase}/${path}`;

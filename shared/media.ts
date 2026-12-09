export const VIDEO_EXTENSIONS = ['mp4', 'webm', 'mov'] as const;

const VIDEO_PATH = new RegExp(`\\.(?:${VIDEO_EXTENSIONS.join('|')})$`, 'i');

export function isVideoPath(path: string): boolean {
  return VIDEO_PATH.test(path);
}

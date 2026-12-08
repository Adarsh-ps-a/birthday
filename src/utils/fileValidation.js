const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const ALLOWED_AUDIO_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/ogg',
  'audio/mp4',
  'audio/aac',
  'audio/x-m4a',
];

export function validateImageFile(file, maxSizeMb = 10) {
  if (!file) return { valid: false, error: 'No file selected.' };
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Please upload a JPG, PNG, WebP, or AVIF image.',
    };
  }
  if (file.size > maxSizeMb * 1024 * 1024) {
    return {
      valid: false,
      error: `Image must be smaller than ${maxSizeMb} MB.`,
    };
  }
  return { valid: true };
}

export function validateAudioFile(file, maxSizeMb = 20) {
  if (!file) return { valid: false, error: 'No audio file selected.' };
  const isAudioExt = /\.(mp3|wav|ogg|m4a|aac)$/i.test(file.name || '');
  if (!ALLOWED_AUDIO_TYPES.includes(file.type) && !isAudioExt) {
    return {
      valid: false,
      error: 'Please upload an MP3, WAV, OGG, M4A, or AAC audio file.',
    };
  }
  if (file.size > maxSizeMb * 1024 * 1024) {
    return {
      valid: false,
      error: `Audio file must be smaller than ${maxSizeMb} MB.`,
    };
  }
  return { valid: true };
}

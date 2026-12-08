import storyConfigJson from '../data/storyConfig.json';

export const STORE_UPDATED_EVENT = 'birthday-story-store-updated';

function cloneConfig() {
  return JSON.parse(JSON.stringify(storyConfigJson));
}

// Pure in-memory store backed by src/data/storyConfig.json (no localStorage)
let memoryStore = cloneConfig();
let adminSessionUnlocked = false;

export function getStoryStore() {
  return memoryStore;
}

export function saveStoryStore(nextStore) {
  memoryStore = nextStore;
  window.dispatchEvent(new CustomEvent(STORE_UPDATED_EVENT));
  return { ok: true };
}

export function updateStorySection(sectionKey, updater) {
  const prevValue = memoryStore[sectionKey];
  const nextValue = typeof updater === 'function' ? updater(prevValue) : updater;
  memoryStore = {
    ...memoryStore,
    [sectionKey]: nextValue,
  };
  window.dispatchEvent(new CustomEvent(STORE_UPDATED_EVENT));
  return nextValue;
}

export function resetStoryStore() {
  memoryStore = cloneConfig();
  window.dispatchEvent(new CustomEvent(STORE_UPDATED_EVENT));
}

export function generateId(prefix = 'item') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function readImageAsDataUrl(file, maxDimension = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function readAudioAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read audio file.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

/**
 * Downloads the current configuration as storyConfig.json so you can replace
 * src/data/storyConfig.json directly.
 */
export function downloadStoryConfigFile() {
  const content = `${JSON.stringify(memoryStore, null, 2)}\n`;
  const blob = new Blob([content], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'storyConfig.json';
  link.click();
  URL.revokeObjectURL(url);
}

export function getExpectedAdminPasscode() {
  return import.meta.env.VITE_ADMIN_PASSCODE || 'birthday-admin';
}

export function isAdminUnlocked() {
  return adminSessionUnlocked;
}

export function unlockAdminWithPasscode(passcode) {
  if (passcode === getExpectedAdminPasscode()) {
    adminSessionUnlocked = true;
    return true;
  }
  return false;
}

export function lockAdminSession() {
  adminSessionUnlocked = false;
}

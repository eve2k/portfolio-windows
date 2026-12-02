export const defaultAppearance = {
  avatar: null,
  wallpaper: { asset: null, animated: true },
};

export const defaultAvatar = '/camellya-avatar.webp';
export const defaultPoster = '/camellya-wallpaper.webp';
export const defaultVideo = '/camellya-wallpaper.mp4';

let appearanceDatabase;

function openDatabase() {
  if (!appearanceDatabase) {
    appearanceDatabase = new Promise((resolve, reject) => {
      const request = window.indexedDB.open('eve2k-portfolio', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('appearance', { keyPath: 'key' });
      request.onsuccess = () => {
        const database = request.result;
        database.onversionchange = () => {
          database.close();
          appearanceDatabase = undefined;
        };
        resolve(database);
      };
      request.onerror = () => reject(request.error);
    });
    appearanceDatabase.catch(() => { appearanceDatabase = undefined; });
  }
  return appearanceDatabase;
}

async function runStorageTransaction(mode, operation) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('appearance', mode);
    const request = operation(transaction.objectStore('appearance'));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error);
  });
}

export async function loadAppearance() {
  const records = await runStorageTransaction('readonly', (store) => store.getAll());
  return Object.fromEntries(records.map(({ key, value }) => [key, value]));
}

export function saveAppearance(key, value) {
  return runStorageTransaction('readwrite', (store) => store.put({ key, value }));
}

function videoPoster(url) {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const timeout = window.setTimeout(() => finish(), 8000);
    let settled = false;

    function finish(poster) {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      video.onloadeddata = null;
      video.onerror = null;
      video.removeAttribute('src');
      video.load();
      if (poster) resolve(poster);
      else reject(new Error('This browser could not read the video.'));
    }

    video.muted = true;
    video.preload = 'auto';
    video.playsInline = true;
    video.onloadeddata = () => {
      const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
      canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
      const context = canvas.getContext('2d');
      if (!context || !video.videoWidth) {
        finish();
        return;
      }
      try {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(finish, 'image/jpeg', 0.85);
      } catch {
        finish();
      }
    };
    video.onerror = () => finish();
    video.src = url;
  });
}

export async function readAsset(file, allowVideo = false) {
  const url = URL.createObjectURL(file);
  try {
    if (file.type.startsWith('image/')) {
      const image = new Image();
      image.src = url;
      await image.decode();
      return { file, poster: null };
    }
    if (allowVideo && file.type.startsWith('video/')) {
      return { file, poster: await videoPoster(url) };
    }
    throw new Error('Unsupported file type.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

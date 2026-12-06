export const defaultAppearance = {
  avatar: null,
  wallpaper: { asset: null, animated: true },
};

export const defaultAvatar = '/images/camellya-avatar.webp';
export const defaultPoster = '/wallpapers/camellya-wallpaper.webp';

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

export function openStorage() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('niukaixin-game-downloads-v1', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('parts');
      request.result.createObjectStore('games');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function read(db, table, key, keyOnly = false) {
  return new Promise((resolve, reject) => {
    const store = db.transaction(table).objectStore(table);
    const request = keyOnly ? store.getKey(key) : store.get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function save(db, table, key, value) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(table, 'readwrite');
    tx.objectStore(table).put(value, key);
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
  });
}

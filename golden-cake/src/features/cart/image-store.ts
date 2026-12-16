/**
 * Conservation locale des images d'impression du panier (IndexedDB).
 * Les images restent sur l'appareil du client : rien n'est envoyé à un serveur.
 * Toutes les opérations échouent sans bruit (navigation privée, stockage plein…) :
 * l'article reste alors dans le panier avec la mention « image à envoyer ».
 */

const DB_NAME = "golden-cake";
const STORE = "cart-images";

export type StoredImage = {
  blob: Blob;
  type: string;
  width: number;
  height: number;
  originalName: string;
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("IndexedDB indisponible"));
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await openDb();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = action(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request.result as T);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function saveCartImage(id: string, image: StoredImage): Promise<boolean> {
  try {
    await run("readwrite", (store) => store.put(image, id));
    return true;
  } catch {
    return false;
  }
}

export async function loadCartImage(id: string): Promise<StoredImage | null> {
  try {
    const value = await run<StoredImage | undefined>("readonly", (store) => store.get(id));
    return value && value.blob instanceof Blob ? value : null;
  } catch {
    return null;
  }
}

export async function deleteCartImage(id: string): Promise<void> {
  try {
    await run("readwrite", (store) => store.delete(id));
  } catch {
    // ignoré
  }
}

/** Supprime les images qui ne sont plus référencées par aucun article. */
export async function pruneCartImages(keep: Set<string>): Promise<void> {
  try {
    const keys = await run<IDBValidKey[]>("readonly", (store) => store.getAllKeys());
    await Promise.all(keys.filter((k) => !keep.has(String(k))).map((k) => deleteCartImage(String(k))));
  } catch {
    // ignoré
  }
}

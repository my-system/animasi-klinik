import type { LogoStyleMode, PhotoSlotKey } from './motion-engine';

const DB_NAME = 'rsb_motion_studio_db';
const DB_VERSION = 1;
const STORE_ASSETS = 'assets';
const STORE_CONFIG = 'config';

export interface StoredAssetRecord {
  key: string; // 'vo' | 'logo' | PhotoSlotKey
  dataUrl: string;
  fileName: string;
  mimeType: string;
  updatedAt: number;
}

export interface StudioConfigRecord {
  logoX: number;
  logoY: number;
  logoSize: number;
  logoStyle: LogoStyleMode;
  sceneStarts: number[] | null;
}

function openStudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_ASSETS)) {
        db.createObjectStore(STORE_ASSETS, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORE_CONFIG)) {
        db.createObjectStore(STORE_CONFIG);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file sebagai Data URL'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}

export async function saveAssetRecord(record: StoredAssetRecord): Promise<void> {
  try {
    const db = await openStudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_ASSETS, 'readwrite');
      tx.objectStore(STORE_ASSETS).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Gracefully ignore storage quota/private-mode errors
  }
}

export async function deleteAssetRecord(key: string): Promise<void> {
  try {
    const db = await openStudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_ASSETS, 'readwrite');
      tx.objectStore(STORE_ASSETS).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

export async function loadAllAssetRecords(): Promise<Record<string, StoredAssetRecord>> {
  try {
    const db = await openStudioDb();
    const list = await new Promise<StoredAssetRecord[]>((resolve, reject) => {
      const tx = db.transaction(STORE_ASSETS, 'readonly');
      const req = tx.objectStore(STORE_ASSETS).getAll();
      req.onsuccess = () => resolve((req.result as StoredAssetRecord[]) || []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    const map: Record<string, StoredAssetRecord> = {};
    for (const item of list) {
      map[item.key] = item;
    }
    return map;
  } catch {
    return {};
  }
}

export async function clearAllStoredAssets(): Promise<void> {
  try {
    const db = await openStudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STORE_ASSETS, STORE_CONFIG], 'readwrite');
      tx.objectStore(STORE_ASSETS).clear();
      tx.objectStore(STORE_CONFIG).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

export async function saveStudioConfig(cfg: StudioConfigRecord): Promise<void> {
  try {
    const db = await openStudioDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_CONFIG, 'readwrite');
      tx.objectStore(STORE_CONFIG).put(cfg, 'studio_v1');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

export async function loadStudioConfig(): Promise<StudioConfigRecord | null> {
  try {
    const db = await openStudioDb();
    const cfg = await new Promise<StudioConfigRecord | null>((resolve, reject) => {
      const tx = db.transaction(STORE_CONFIG, 'readonly');
      const req = tx.objectStore(STORE_CONFIG).get('studio_v1');
      req.onsuccess = () => resolve((req.result as StudioConfigRecord) || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return cfg;
  } catch {
    return null;
  }
}

async function resolveAssetAsDataUrl(urlOrData: string): Promise<string> {
  if (!urlOrData) return '';
  if (urlOrData.startsWith('data:')) return urlOrData;
  try {
    const res = await fetch(urlOrData);
    if (!res.ok) return '';
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch {
    return '';
  }
}

export async function exportStandaloneHtml(params: {
  voDataUrl: string;
  logoDataUrl: string;
  photos: Partial<Record<PhotoSlotKey, string>>;
  logoX: number;
  logoY: number;
  logoSize: number;
  logoStyle: LogoStyleMode;
  sceneStarts: number[];
}): Promise<void> {
  const res = await fetch('/assets/aistudio/rsb_motion_graphic_LITE_untuk_gemini_05487042.html');
  if (!res.ok) {
    throw new Error('Template HTML tidak ditemukan.');
  }
  let html = await res.text();

  const [vo, logo, gedung, char3d] =
    await Promise.all([
      resolveAssetAsDataUrl(params.voDataUrl || ''),
      resolveAssetAsDataUrl(params.logoDataUrl || ''),
      resolveAssetAsDataUrl(params.photos.gedung || ''),
      resolveAssetAsDataUrl(params.photos.char3d || ''),
    ]);

  const assetsObj = {
    vo,
    logo,
    gedung,
    char3d,
  };

  // Inject embedded assets cleanly
  html = html.replace(
    /const EMBEDDED_ASSETS = \{[\s\S]*?\};/,
    `const EMBEDDED_ASSETS = ${JSON.stringify(assetsObj)};`
  );

  // Inject calibrated CSS logo tokens
  html = html
    .replace(/--logo-h:\s*200px;/, `--logo-h: ${params.logoSize}px;`)
    .replace(/--logo-y:\s*130px;/, `--logo-y: ${params.logoY}px;`)
    .replace(/--logo-x:\s*0px;/, `--logo-x: ${params.logoX}px;`)
    .replace(
      /class="logo-card style-light"/,
      `class="logo-card style-${params.logoStyle}"`
    );

  // Inject calibrated scene starts if customized
  params.sceneStarts.forEach((val, idx) => {
    const scId = `sc-${idx + 1}`;
    const regex = new RegExp(`(id:\\s*'${scId}'[\\s\\S]*?defStart:\\s*)([0-9.]+)`);
    html = html.replace(regex, `$1${val.toFixed(2)}`);
  });

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'rsb_sitti_masyithah_palu_FULL.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

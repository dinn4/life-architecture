import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
} from "firebase/firestore";
import { db } from "./firebase";

export const STORAGE_KEY = "life_architecture_v3_data";
export const THEME_KEY = "la_theme";

// Struktur lama (tetap disimpan sebagai cadangan / sumber migrasi)
export const CLOUD_COLLECTION = "lifeArchitecture";
export const LEGACY_DOC_ID = "main";

// Struktur baru (terpecah per bagian & per partner)
export const SHARED_DOC_ID = "shared";
export const PROFILES_COLLECTION = "lifeArchitectureProfiles";

const cloneClean = (val) => JSON.parse(JSON.stringify(val));

export const extractSharedPayload = (data, defaultData = {}) => ({
  sharedSpace: {
    ...(defaultData.sharedSpace || {}),
    ...(data?.sharedSpace || {}),
  },
  agendas: Array.isArray(data?.agendas)
    ? data.agendas
    : defaultData.agendas || [],
  customLabels: data?.customLabels || defaultData.customLabels || {},
});

export const normalizeAppData = (raw, defaultData, createProfile) => {
  const incoming = raw && typeof raw === "object" ? raw : {};
  const merged = {
    ...defaultData,
    ...incoming,
    sharedSpace: {
      ...defaultData.sharedSpace,
      ...(incoming.sharedSpace || {}),
    },
  };

  const sourceProfiles =
    incoming.profiles && Object.keys(incoming.profiles).length
      ? incoming.profiles
      : defaultData.profiles;

  merged.profiles = {};
  Object.keys(sourceProfiles).forEach((key) => {
    const profile = sourceProfiles[key] || {};
    merged.profiles[key] = {
      ...createProfile(profile.name || "Partner", profile.role || "Strategist"),
      ...profile,
    };
  });

  if (!Array.isArray(merged.agendas)) {
    merged.agendas = defaultData.agendas;
  }

  return merged;
};

export const loadLocalData = (defaultData, createProfile) => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved
      ? normalizeAppData(JSON.parse(saved), defaultData, createProfile)
      : defaultData;
  } catch {
    return defaultData;
  }
};

export const saveLocalData = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
};

/**
 * Menyimpan HANYA dokumen yang benar-benar berubah (anti saling timpa).
 * Mengembalikan { ok: boolean, error?: string }
 */
export const saveCloudChanges = async (prevData, nextData, defaultData = {}) => {
  try {
    const now = new Date().toISOString();
    const tasks = [];

    // 1. Cek perubahan data bersama (sharedSpace, agendas, customLabels)
    const prevShared = extractSharedPayload(prevData, defaultData);
    const nextShared = extractSharedPayload(nextData, defaultData);
    if (!prevData || JSON.stringify(prevShared) !== JSON.stringify(nextShared)) {
      tasks.push(
        setDoc(doc(db, CLOUD_COLLECTION, SHARED_DOC_ID), {
          ...cloneClean(nextShared),
          updatedAt: now,
        })
      );
    }

    // 2. Cek perubahan per profil partner (update / tambah)
    const prevProfiles = prevData?.profiles || {};
    const nextProfiles = nextData?.profiles || {};

    Object.keys(nextProfiles).forEach((key) => {
      if (
        !prevData ||
        JSON.stringify(prevProfiles[key] || null) !==
          JSON.stringify(nextProfiles[key] || null)
      ) {
        tasks.push(
          setDoc(doc(db, PROFILES_COLLECTION, key), {
            ...cloneClean(nextProfiles[key]),
            updatedAt: now,
          })
        );
      }
    });

    // 3. Cek partner yang dihapus
    if (prevData) {
      Object.keys(prevProfiles).forEach((key) => {
        if (!nextProfiles[key]) {
          tasks.push(deleteDoc(doc(db, PROFILES_COLLECTION, key)));
        }
      });
    }

    if (tasks.length > 0) {
      await Promise.all(tasks);
    }

    return { ok: true };
  } catch (err) {
    console.error("Gagal menyimpan ke Firestore:", err);
    return {
      ok: false,
      error: err?.message || "Gagal sinkronisasi ke cloud.",
    };
  }
};

/**
 * Migrasi otomatis sekali jalan jika struktur baru masih kosong
 * tetapi dokumen lama (lifeArchitecture/main) masih ada.
 */
const migrateLegacyIfNeeded = async (defaultData, createProfile) => {
  const sharedRef = doc(db, CLOUD_COLLECTION, SHARED_DOC_ID);
  const sharedSnap = await getDoc(sharedRef);
  const profilesSnap = await getDocs(collection(db, PROFILES_COLLECTION));

  if (sharedSnap.exists() || !profilesSnap.empty) return;

  const legacySnap = await getDoc(doc(db, CLOUD_COLLECTION, LEGACY_DOC_ID));
  if (!legacySnap.exists()) return;

  const normalized = normalizeAppData(
    legacySnap.data(),
    defaultData,
    createProfile
  );
  await saveCloudChanges(null, normalized, defaultData);
  console.info("Migrasi otomatis dari lifeArchitecture/main selesai.");
};

/**
 * Subscribe real-time ke dokumen shared + koleksi profiles secara terpisah.
 */
export const subscribeCloudData = (defaultData, createProfile, onData) => {
  let latestShared = extractSharedPayload(defaultData, defaultData);
  let latestProfiles = {};
  let hasLoadedShared = false;
  let hasLoadedProfiles = false;

  const emitMerged = () => {
    if (!hasLoadedShared && !hasLoadedProfiles) return;
    const raw = {
      ...defaultData,
      ...latestShared,
      profiles: Object.keys(latestProfiles).length
        ? latestProfiles
        : defaultData.profiles,
    };
    const normalized = normalizeAppData(raw, defaultData, createProfile);
    saveLocalData(normalized);
    onData(normalized);
  };

  // Jalankan pengecekan migrasi di belakang layar (tidak memblokir UI)
  migrateLegacyIfNeeded(defaultData, createProfile).catch((err) => {
    console.error("Gagal cek migrasi data lama:", err);
  });

  const unsubShared = onSnapshot(
    doc(db, CLOUD_COLLECTION, SHARED_DOC_ID),
    (snapshot) => {
      if (snapshot.exists()) {
        const d = snapshot.data();
        latestShared = {
          sharedSpace: {
            ...(defaultData.sharedSpace || {}),
            ...(d.sharedSpace || {}),
          },
          agendas: Array.isArray(d.agendas)
            ? d.agendas
            : defaultData.agendas || [],
          customLabels: d.customLabels || defaultData.customLabels || {},
        };
        hasLoadedShared = true;
        emitMerged();
      }
    },
    (err) => console.error("Gagal sinkronisasi shared Firestore:", err)
  );

  const unsubProfiles = onSnapshot(
    collection(db, PROFILES_COLLECTION),
    (snapshot) => {
      if (!snapshot.empty) {
        const nextProfiles = {};
        snapshot.forEach((docSnap) => {
          const { updatedAt, ...profileData } = docSnap.data() || {};
          nextProfiles[docSnap.id] = profileData;
        });
        latestProfiles = nextProfiles;
        hasLoadedProfiles = true;
        emitMerged();
      }
    },
    (err) => console.error("Gagal sinkronisasi profil Firestore:", err)
  );

  return () => {
    unsubShared();
    unsubProfiles();
  };
};

// Alias kompatibilitas jika masih ada file lain yang memanggil saveCloudData
export const saveCloudData = async (data, defaultData = {}) => {
  const res = await saveCloudChanges(null, data, defaultData);
  return res.ok;
};

export const applyCustomLabels = (baseTranslations, overrides) => {
  if (!overrides || !Object.keys(overrides).length) return baseTranslations;
  const cloned = JSON.parse(JSON.stringify(baseTranslations));

  Object.keys(overrides).forEach((path) => {
    const parts = path.split(".");
    let cursor = cloned;
    for (let i = 0; i < parts.length - 1 && cursor; i++) {
      cursor =
        cursor[parts[i]] && typeof cursor[parts[i]] === "object"
          ? cursor[parts[i]]
          : null;
    }
    if (
      cursor &&
      typeof overrides[path] === "string" &&
      overrides[path].trim()
    ) {
      cursor[parts[parts.length - 1]] = overrides[path];
    }
  });

  return cloned;
};

export const downloadBackupJSON = (
  data,
  filenamePrefix = "life-architecture-backup"
) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
};
export const STORAGE_KEY = "life_architecture_v3_data";
export const THEME_KEY = "la_theme";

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
    return saved ? normalizeAppData(JSON.parse(saved), defaultData, createProfile) : defaultData;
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

export const applyCustomLabels = (baseTranslations, overrides) => {
  if (!overrides || !Object.keys(overrides).length) return baseTranslations;
  const cloned = JSON.parse(JSON.stringify(baseTranslations));

  Object.keys(overrides).forEach((path) => {
    const parts = path.split(".");
    let cursor = cloned;
    for (let i = 0; i < parts.length - 1 && cursor; i++) {
      cursor = cursor[parts[i]] && typeof cursor[parts[i]] === "object" ? cursor[parts[i]] : null;
    }
    if (cursor && typeof overrides[path] === "string" && overrides[path].trim()) {
      cursor[parts[parts.length - 1]] = overrides[path];
    }
  });

  return cloned;
};

export const downloadBackupJSON = (data, filenamePrefix = "life-architecture-backup") => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filenamePrefix}-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
};
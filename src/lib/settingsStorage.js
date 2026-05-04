export const SETTINGS_KEY = "auto_best_settings";

export const DEFAULT_SETTINGS = {
  garageName: "Cars Club",
  subtitle: "Garage Billing & Profit Manager",
  ownerName: "Owner",
  userId: "admin",
  password: "1234",
  phone: "",
  address: "",
  gstNumber: "",
  billPrefix: "CC"
};

export const getSettings = () => {
  if (typeof window === "undefined") return { ...DEFAULT_SETTINGS };

  try {
    const settingsStr = localStorage.getItem(SETTINGS_KEY);
    if (!settingsStr) return { ...DEFAULT_SETTINGS };

    const parsed = JSON.parse(settingsStr);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ...DEFAULT_SETTINGS };
    }

    const merged = { ...DEFAULT_SETTINGS, ...parsed };
    return {
      ...merged,
      userId:
        typeof merged.userId === "string" && merged.userId.trim()
          ? merged.userId
          : DEFAULT_SETTINGS.userId,
      password:
        typeof merged.password === "string" && merged.password
          ? merged.password
          : DEFAULT_SETTINGS.password,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

export const saveSettings = (settings) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

export const resetSettings = () => {
  if (typeof window === "undefined") return;
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
  return DEFAULT_SETTINGS;
};

const MEDICATIONS_KEY = "medione-medications-v1";
const DOSE_LOGS_KEY = "medione-dose-logs-v1";
const PROFILE_KEY = "medione-profile-v1";

function readFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    console.warn(`Could not read ${key} from local storage:`, error);
    return fallback;
  }
}

function writeToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Could not save ${key} to local storage:`, error);
  }
}

export const medicationService = {
  getMedications: () => readFromStorage(MEDICATIONS_KEY, []),
  saveMedications: (medications) => writeToStorage(MEDICATIONS_KEY, medications),
  getDoseLogs: () => readFromStorage(DOSE_LOGS_KEY, []),
  saveDoseLogs: (logs) => writeToStorage(DOSE_LOGS_KEY, logs),
  getProfile: () =>
    readFromStorage(PROFILE_KEY, {
      name: "",
      email: "",
      phone: "",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
    }),
  saveProfile: (profile) => writeToStorage(PROFILE_KEY, profile),
};

import { seedPredictions } from "../data/appData";

const keys = {
  auth: "heartguard.auth",
  profile: "heartguard.profile",
  predictions: "heartguard.predictions",
};

const defaultProfile = {
  name: "Harish Kumar",
  email: "harish@example.com",
  role: "Product Demo User",
  phone: "+91 98765 43210",
  organization: "HeartGuard AI",
  avatar: "HK",
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  return value;
}

export function getProfile() {
  return readJson(keys.profile, defaultProfile);
}

export function saveProfile(profile) {
  const avatar = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return writeJson(keys.profile, { ...profile, avatar: avatar || "HG" });
}

export function isAuthenticated() {
  return readJson(keys.auth, false);
}

export function loginUser(profile = defaultProfile) {
  writeJson(keys.auth, true);
  if (!localStorage.getItem(keys.profile)) {
    saveProfile(profile);
  }
}

export function logoutUser() {
  writeJson(keys.auth, false);
}

export function getPredictions() {
  const records = readJson(keys.predictions, null);
  if (records) return records;
  return writeJson(keys.predictions, seedPredictions);
}

export function savePrediction(prediction) {
  const next = [prediction, ...getPredictions()];
  return writeJson(keys.predictions, next);
}

export function deletePrediction(id) {
  const next = getPredictions().filter((prediction) => prediction.id !== id);
  return writeJson(keys.predictions, next);
}

export function clearPredictions() {
  return writeJson(keys.predictions, []);
}

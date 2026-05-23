import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY   = 'qrdine_token';
const CAPTAIN_KEY = 'qrdine_captain';

export interface Captain {
  id:           string;
  captainId:    string;
  name:         string;
  mobile:       string;
  email:        string;
  restaurantId: string;
}

let _token:   string | null  = null;
let _captain: Captain | null = null;

// Platform-aware storage (SecureStore on native, localStorage on web)
async function storageSet(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
  } else {
    await SecureStore.setItemAsync(key, value);
  }
}

async function storageGet(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

async function storageDelete(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
  } else {
    await SecureStore.deleteItemAsync(key);
  }
}

export async function initAuth(): Promise<boolean> {
  try {
    _token        = await storageGet(TOKEN_KEY);
    const raw     = await storageGet(CAPTAIN_KEY);
    _captain      = raw ? (JSON.parse(raw) as Captain) : null;
  } catch {
    _token   = null;
    _captain = null;
  }
  return _token !== null;
}

export async function saveSession(token: string, captain: Captain): Promise<void> {
  _token   = token;
  _captain = captain;
  await storageSet(TOKEN_KEY,   token);
  await storageSet(CAPTAIN_KEY, JSON.stringify(captain));
}

export async function clearSession(): Promise<void> {
  _token   = null;
  _captain = null;
  await storageDelete(TOKEN_KEY);
  await storageDelete(CAPTAIN_KEY);
}

export function getToken(): string | null {
  if (_token || Platform.OS !== 'web') return _token;

  try {
    _token = localStorage.getItem(TOKEN_KEY);
  } catch {
    _token = null;
  }

  return _token;
}
export function getCaptain(): Captain | null { return _captain; }
export function isLoggedIn(): boolean        { return _token !== null; }

export function setLoggedIn(_v: boolean) {}
export async function logout() { await clearSession(); }

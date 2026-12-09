import AsyncStorage from '@react-native-async-storage/async-storage';

export interface RecentScan {
  name: string;
  headline: string | null;
  level: string | null;
  scannedAt: string;
  link: string;
  phone?: string | null;
  city?: string | null;
}

const KEY = 'bioqr.recentScans';
const MAX_ITEMS = 200;

export async function addRecentScan(entry: RecentScan): Promise<void> {
  try {
    const existing = await loadRecentScans();
    const next = [entry, ...existing.filter((item) => item.link !== entry.link)].slice(0, MAX_ITEMS);
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // best-effort history
  }
}

export async function loadRecentScans(): Promise<RecentScan[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as RecentScan[]) : [];
  } catch {
    return [];
  }
}

export async function removeRecentScan(link: string): Promise<RecentScan[]> {
  const next = (await loadRecentScans()).filter((item) => item.link !== link);
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export async function clearRecentScans(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}

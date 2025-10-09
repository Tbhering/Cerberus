import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { Buffer } from 'buffer';

export async function pickImageAsync(): Promise<string | null> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') return null;
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.8,
  });
  if (res.canceled) return null;
  return res.assets[0].uri;
}

export function guessMime(uri: string) {
  const u = (uri || '').toLowerCase();
  if (u.endsWith('.png')) return 'image/png';
  if (u.endsWith('.jpg') || u.endsWith('.jpeg')) return 'image/jpeg';
  return 'image/jpeg';
}

export async function uriToBytes(uri: string): Promise<{ bytes: Uint8Array; mime: string }> {
  const mime = guessMime(uri);
  try {
    const resp = await fetch(uri as any);
    const ab = await resp.arrayBuffer();
    return { bytes: new Uint8Array(ab), mime };
  } catch {
    const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' as const });
    const bytes = new Uint8Array(Buffer.from(base64, 'base64'));
    return { bytes, mime };
  }
}

export const fmt = {
  pad: (n: number) => n.toString().padStart(2, '0'),
  date(d: Date) { return `${this.pad(d.getDate())}/${this.pad(d.getMonth() + 1)}/${d.getFullYear()}`; },
  time(d: Date) { return `${this.pad(d.getHours())}:${this.pad(d.getMinutes())}`; },
};

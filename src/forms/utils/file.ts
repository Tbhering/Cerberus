import * as FileSystem from 'expo-file-system';

export async function uriToBlob(uri: string) {
  // tenta via fetch (iOS / alguns Androids)
  try {
    const resp = await fetch(uri);
    return await resp.blob();
  } catch {
    // fallback Android (content://)
    const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
    // converte base64 -> Blob usando data URL
    const resp2 = await fetch(`data:image/jpeg;base64,${base64}`);
    return await resp2.blob();
  }
}


import * as DocumentPicker from 'expo-document-picker';

/** Progress files in a browser: a download and a file chooser. Nothing is sent anywhere. */

/** A download belongs to the browser and the user; the app holds no copy. */
export function clearSavedFiles(): void {}

export async function giveFile(name: string, text: string): Promise<boolean> {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return true;
}

export async function chooseFile(): Promise<string | null> {
  const picked = await DocumentPicker.getDocumentAsync({ type: ['.json', 'application/json'], base64: false });
  if (picked.canceled) return null;
  const { file, uri } = picked.assets[0];
  URL.revokeObjectURL(uri);
  return file ? file.text() : null;
}

/** In a browser every stored photo is already a data: URI; a blob: address is gone after a reload. */
export async function readPhoto(): Promise<string | null> {
  return null;
}

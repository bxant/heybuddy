import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/** Progress files on phones and tablets. The web version is backup-file.web.ts. */

const savedFiles = () => new Directory(Paths.cache, 'progress-files');

/** Removes the progress files this app still holds after sharing them. */
export function clearSavedFiles(): void {
  const folder = savedFiles();
  if (folder.exists) folder.delete();
}

/** Opens the share sheet with the file. False when this device has no share sheet. */
export async function giveFile(name: string, text: string): Promise<boolean> {
  if (!(await Sharing.isAvailableAsync())) return false;
  // The receiving app may read the file after the share sheet closes, so it is cleared on the next save or when a profile is deleted.
  clearSavedFiles();
  const folder = savedFiles();
  folder.create();
  const file = new File(folder, name);
  file.create();
  await file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: 'Save progress' });
  return true;
}

/** Lets the user choose a file and returns its text, or null when they cancel. */
export async function chooseFile(): Promise<string | null> {
  // Any type: phones often don't recognize a .json file from a message or a drive. parseBackup checks the content.
  const picked = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
  if (picked.canceled) return null;
  const copy = new File(picked.assets[0].uri);
  try {
    return await copy.text();
  } finally {
    copy.delete();
  }
}

/** A photo kept as a separate file, as a data: URI. */
export async function readPhoto(uri: string): Promise<string | null> {
  const file = new File(uri);
  return file.exists ? `data:${file.type || 'image/jpeg'};base64,${await file.base64()}` : null;
}

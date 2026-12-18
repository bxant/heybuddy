import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

const MAX_EDGE = 480;

/**
 * Let the caregiver pick a photo, shrink it, and return it as a self-contained
 * JPEG data URI so it survives in local storage (localStorage on web) with the set.
 * Returns null when cancelled or permission is refused.
 */
export async function pickPhoto(): Promise<string | null> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return null;
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });
  if (result.canceled || !result.assets?.[0]) return null;
  const asset = result.assets[0];
  try {
    const landscape = (asset.width ?? 0) >= (asset.height ?? 0);
    const ref = await ImageManipulator.manipulate(asset.uri)
      .resize(
        landscape
          ? { width: Math.min(asset.width || MAX_EDGE, MAX_EDGE) }
          : { height: Math.min(asset.height || MAX_EDGE, MAX_EDGE) },
      )
      .renderAsync();
    const saved = await ref.saveAsync({ base64: true, compress: 0.7, format: SaveFormat.JPEG });
    return saved.base64 ? `data:image/jpeg;base64,${saved.base64}` : saved.uri;
  } catch {
    return asset.uri;
  }
}

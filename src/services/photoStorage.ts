
import RNFS from 'react-native-fs';

const PHOTO_DIRECTORY = `${RNFS.DocumentDirectoryPath}/cooknote-photos`;

function getExtension(
  sourcePath: string,
  mimeType?: string,
): string {
  if (mimeType) {
    const mimeExtension = mimeType.split('/')[1];

    if (mimeExtension) {
      const normalized = mimeExtension
        .toLowerCase()
        .replace('jpeg', 'jpg');

      if (/^[a-z0-9]+$/.test(normalized)) {
        return normalized;
      }
    }
  }

  const cleanPath = sourcePath.split('?')[0] ?? sourcePath;
  const match = cleanPath.match(/\.([a-zA-Z0-9]+)$/);

  return match?.[1]?.toLowerCase() ?? 'jpg';
}

function normalizeSourcePath(uri: string): string {
  if (uri.startsWith('file://')) {
    return uri.replace(/^file:\/\//, '');
  }

  return uri;
}

function isCookNotePhoto(path: string): boolean {
  return path.startsWith(`${PHOTO_DIRECTORY}/`);
}

export async function savePhotoToAppStorage(
  sourceUri: string,
  mimeType?: string,
): Promise<string> {
  if (!sourceUri.trim()) {
    throw new Error('The photo source is empty.');
  }

  await RNFS.mkdir(PHOTO_DIRECTORY);

  const extension = getExtension(sourceUri, mimeType);
  const uniqueName = `photo-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 10)}.${extension}`;

  const destinationPath = `${PHOTO_DIRECTORY}/${uniqueName}`;
  const sourcePath = normalizeSourcePath(sourceUri);

  await RNFS.copyFile(sourcePath, destinationPath);

  const destinationExists = await RNFS.exists(destinationPath);

  if (!destinationExists) {
    throw new Error('The photo could not be saved.');
  }

  return `file://${destinationPath}`;
}

export async function deleteStoredPhoto(
  photoUri?: string,
): Promise<void> {
  if (!photoUri) {
    return;
  }

  const path = normalizeSourcePath(photoUri);

  // Only delete photos owned by CookNote.
  if (!isCookNotePhoto(path)) {
    return;
  }

  const exists = await RNFS.exists(path);

  if (exists) {
    await RNFS.unlink(path);
  }
}

export async function deleteStoredPhotos(
  photoUris: Array<string | undefined>,
): Promise<void> {
  const uniqueUris = [
    ...new Set(photoUris.filter(
      (uri): uri is string => Boolean(uri),
    )),
  ];

  const results = await Promise.allSettled(
    uniqueUris.map((uri) => deleteStoredPhoto(uri)),
  );

  const failedDeletions = results.filter(
    (result) => result.status === 'rejected',
  );

  if (failedDeletions.length > 0) {
    throw new Error(
      `Could not delete ${failedDeletions.length} stored photo(s).`,
    );
  }
}

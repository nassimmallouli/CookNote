
jest.mock('react-native-fs', () => ({
  __esModule: true,
  default: {
    DocumentDirectoryPath: '/documents',
    mkdir: jest.fn(),
    copyFile: jest.fn(),
    exists: jest.fn(),
    unlink: jest.fn(),
  },
}));

import RNFS from 'react-native-fs';

import {
  deleteStoredPhoto,
  deleteStoredPhotos,
  savePhotoToAppStorage,
} from '../photoStorage';

const mockedFS = RNFS as unknown as {
  DocumentDirectoryPath: string;
  mkdir: jest.Mock;
  copyFile: jest.Mock;
  exists: jest.Mock;
  unlink: jest.Mock;
};

describe('photoStorage', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockedFS.mkdir.mockResolvedValue(undefined);
    mockedFS.copyFile.mockResolvedValue(undefined);
    mockedFS.exists.mockResolvedValue(true);
    mockedFS.unlink.mockResolvedValue(undefined);
  });

  describe('savePhotoToAppStorage', () => {
    it('saves a photo inside the CookNote directory', async () => {
      const result = await savePhotoToAppStorage(
        'file:///temporary/image.jpg',
      );

      expect(mockedFS.mkdir).toHaveBeenCalledWith(
        '/documents/cooknote-photos',
      );

      expect(mockedFS.copyFile).toHaveBeenCalledWith(
        '/temporary/image.jpg',
        expect.stringMatching(
          /^\/documents\/cooknote-photos\/photo-.+\.jpg$/,
        ),
      );

      expect(mockedFS.exists).toHaveBeenCalledWith(
        expect.stringMatching(
          /^\/documents\/cooknote-photos\/photo-.+\.jpg$/,
        ),
      );

      expect(result).toMatch(
        /^file:\/\/\/documents\/cooknote-photos\/photo-.+\.jpg$/,
      );
    });

    it('uses the extension from the MIME type', async () => {
      const result = await savePhotoToAppStorage(
        '/temporary/image',
        'image/jpeg',
      );

      expect(result).toMatch(/\.jpg$/);
    });

    it('rejects an empty source URI', async () => {
      await expect(
        savePhotoToAppStorage('   '),
      ).rejects.toThrow('The photo source is empty.');

      expect(mockedFS.mkdir).not.toHaveBeenCalled();
      expect(mockedFS.copyFile).not.toHaveBeenCalled();
    });

    it('rejects when the copied photo does not exist', async () => {
      mockedFS.exists.mockResolvedValue(false);

      await expect(
        savePhotoToAppStorage('/temporary/image.jpg'),
      ).rejects.toThrow('The photo could not be saved.');
    });

    it('propagates file copy errors', async () => {
      mockedFS.copyFile.mockRejectedValue(
        new Error('Copy failed'),
      );

      await expect(
        savePhotoToAppStorage('/temporary/image.jpg'),
      ).rejects.toThrow('Copy failed');
    });
  });

  describe('deleteStoredPhoto', () => {
    it('does nothing when the photo URI is undefined', async () => {
      await expect(
        deleteStoredPhoto(undefined),
      ).resolves.toBeUndefined();

      expect(mockedFS.exists).not.toHaveBeenCalled();
      expect(mockedFS.unlink).not.toHaveBeenCalled();
    });

    it('does not delete a photo outside the CookNote directory', async () => {
      await deleteStoredPhoto(
        'file:///other-app/photo.jpg',
      );

      expect(mockedFS.exists).not.toHaveBeenCalled();
      expect(mockedFS.unlink).not.toHaveBeenCalled();
    });

    it('deletes an existing CookNote photo', async () => {
      await deleteStoredPhoto(
        'file:///documents/cooknote-photos/photo-123.jpg',
      );

      expect(mockedFS.exists).toHaveBeenCalledWith(
        '/documents/cooknote-photos/photo-123.jpg',
      );

      expect(mockedFS.unlink).toHaveBeenCalledWith(
        '/documents/cooknote-photos/photo-123.jpg',
      );
    });

    it('does not unlink a photo that no longer exists', async () => {
      mockedFS.exists.mockResolvedValue(false);

      await deleteStoredPhoto(
        'file:///documents/cooknote-photos/photo-123.jpg',
      );

      expect(mockedFS.unlink).not.toHaveBeenCalled();
    });

    it('propagates deletion errors', async () => {
      mockedFS.unlink.mockRejectedValue(
        new Error('Deletion failed'),
      );

      await expect(
        deleteStoredPhoto(
          'file:///documents/cooknote-photos/photo-123.jpg',
        ),
      ).rejects.toThrow('Deletion failed');
    });
  });

  describe('deleteStoredPhotos', () => {
    it('deletes unique stored photos only once', async () => {
      const photoUri =
        'file:///documents/cooknote-photos/photo-123.jpg';

      await deleteStoredPhotos([
        photoUri,
        photoUri,
        undefined,
      ]);

      expect(mockedFS.unlink).toHaveBeenCalledTimes(1);
      expect(mockedFS.unlink).toHaveBeenCalledWith(
        '/documents/cooknote-photos/photo-123.jpg',
      );
    });

    it('rejects when at least one photo cannot be deleted', async () => {
      mockedFS.unlink.mockRejectedValue(
        new Error('Deletion failed'),
      );

      await expect(
        deleteStoredPhotos([
          'file:///documents/cooknote-photos/photo-123.jpg',
        ]),
      ).rejects.toThrow(
        'Could not delete 1 stored photo(s).',
      );
    });
  });
});


import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  StyleSheet,
  View,
} from 'react-native';

import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  usePhotoOutput,
} from 'react-native-vision-camera';

import {
  launchImageLibrary,
} from 'react-native-image-picker';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/useTheme';
import {
  deleteStoredPhoto,
  savePhotoToAppStorage,
} from '@/services/photoStorage';

interface PhotoPickerProps {
  value?: string;
  onChange: (uri?: string) => void;
}

interface CameraCaptureModalProps {
  visible: boolean;
  onClose: () => void;
  onCaptured: (filePath: string) => Promise<void>;
}

function CameraCaptureModal({
  visible,
  onClose,
  onCaptured,
}: CameraCaptureModalProps) {

  const {
    hasPermission,
    canRequestPermission,
    requestPermission,
  } = useCameraPermission();

  const device = useCameraDevice('back');

  const photoOutput = usePhotoOutput({
    containerFormat: 'jpeg',
    quality: 0.9,
    qualityPrioritization: 'balanced',
  });

  const [capturing, setCapturing] = useState(false);

  const handlePermission = async () => {
    try {
      if (canRequestPermission) {
        const granted = await requestPermission();

        if (!granted) {
          Alert.alert(
            'Camera permission',
            'Camera access is required to take a photo.',
          );
        }

        return;
      }

      await Linking.openSettings();
    } catch {
      Alert.alert(
        'Permission error',
        'Unable to request camera permission.',
      );
    }
  };

  const handleCapture = async () => {
    if (capturing) {
      return;
    }

    try {
      setCapturing(true);

      const photo = await photoOutput.capturePhotoToFile(
        { flashMode: 'off' },
        {},
      );

      await onCaptured(photo.filePath);
      onClose();
    } catch {
      Alert.alert(
        'Camera error',
        'Unable to capture or save the photo. Please try again.',
      );
    } finally {
      setCapturing(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.cameraContainer}>
        {hasPermission && device ? (
          <>
            <Camera
              style={StyleSheet.absoluteFill}
              device={device}
              outputs={[photoOutput]}
              isActive={visible}
            />

            <View style={styles.cameraHeader}>
              <AppButton
                title="Close"
                variant="outline"
                onPress={onClose}
              />
            </View>

            <View style={styles.cameraFooter}>
              {capturing ? (
                <ActivityIndicator
                  size="large"
                  color="#FFFFFF"
                />
              ) : (
                <AppButton
                  title="Take photo"
                  onPress={handleCapture}
                />
              )}
            </View>
          </>
        ) : (
          <View style={styles.permissionContainer}>
            <AppText
              variant="title"
              color="#FFFFFF"
            >
              {!hasPermission
                ? 'Camera permission required'
                : 'Camera unavailable'}
            </AppText>

            <AppText color="#FFFFFF" textAlign="center">
              {!hasPermission
                ? 'Allow CookNote to access your camera.'
                : 'No back camera is available on this device.'}
            </AppText>

            {!hasPermission ? (
              <AppButton
                title={
                  canRequestPermission
                    ? 'Grant permission'
                    : 'Open settings'
                }
                onPress={handlePermission}
              />
            ) : null}

            <AppButton
              title="Close"
              variant="outline"
              onPress={onClose}
            />
          </View>
        )}
      </View>
    </Modal>
  );
}

export function PhotoPicker({
  value,
  onChange,
}: PhotoPickerProps) {
  const { theme } = useTheme();

  const [cameraVisible, setCameraVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const saveAndReplace = async (
    sourceUri: string,
    mimeType?: string,
  ) => {
    if (saving) {
      return;
    }

    try {
      setSaving(true);

      // Save the new image before deleting the old one.
      const savedUri = await savePhotoToAppStorage(
        sourceUri,
        mimeType,
      );

      const previousUri = value;

      onChange(savedUri);

      if (previousUri && previousUri !== savedUri) {
        await deleteStoredPhoto(previousUri);
      }
    } catch {
      Alert.alert(
        'Photo error',
        'Unable to save this photo. Please try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleGallery = async () => {
    try {
      const response = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1,
      });

      if (response.didCancel) {
        return;
      }

      if (response.errorCode) {
        Alert.alert(
          'Gallery error',
          response.errorMessage ?? 'Unable to open the gallery.',
        );
        return;
      }

      const asset = response.assets?.[0];

      if (!asset?.uri) {
        Alert.alert(
          'Gallery error',
          'No valid image was selected.',
        );
        return;
      }

      await saveAndReplace(asset.uri, asset.type);
    } catch {
      Alert.alert(
        'Gallery error',
        'Unable to select a photo.',
      );
    }
  };

  const handleCameraCapture = async (filePath: string) => {
    await saveAndReplace(filePath, 'image/jpeg');
  };

  const handleRemove = () => {
    Alert.alert(
      'Remove photo',
      'Are you sure you want to remove this photo?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            const previousUri = value;

            onChange(undefined);

            deleteStoredPhoto(previousUri).catch(() => undefined);
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <AppText variant="subtitle" weight="bold">
        Photo
      </AppText>

      {value ? (
        <Image
          source={{ uri: value }}
          style={styles.preview}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[
            styles.placeholder,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <AppText color={theme.colors.textSecondary}>
            No photo selected
          </AppText>
        </View>
      )}

      {saving ? (
        <ActivityIndicator
          size="small"
          color={theme.colors.primary}
        />
      ) : (
        <View style={styles.actions}>
          <AppButton
            title="Take photo"
            variant="outline"
            onPress={() => setCameraVisible(true)}
          />

          <AppButton
            title="Choose from gallery"
            variant="outline"
            onPress={handleGallery}
          />

          {value ? (
            <AppButton
              title="Remove photo"
              variant="outline"
              onPress={handleRemove}
            />
          ) : null}
        </View>
      )}

      <CameraCaptureModal
        visible={cameraVisible}
        onClose={() => setCameraVisible(false)}
        onCaptured={handleCameraCapture}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  preview: {
    width: '100%',
    height: 210,
    borderRadius: 12,
    backgroundColor: '#EEEEEE',
  },
  placeholder: {
    height: 140,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    gap: 8,
  },
  cameraContainer: {
    flex: 1,
    justifyContent: 'space-between',
    backgroundColor: '#000000',
  },
  cameraHeader: {
    padding: 20,
    paddingTop: 50,
    alignItems: 'flex-start',
  },
  cameraFooter: {
    padding: 24,
    paddingBottom: 40,
    alignItems: 'center',
  },
  permissionContainer: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 18,
  },
});

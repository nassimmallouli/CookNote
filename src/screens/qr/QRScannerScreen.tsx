
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AppState,
  StyleSheet,
  View,
} from 'react-native';

import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';

import {
  useBarcodeScannerOutput,
} from 'react-native-vision-camera-barcode-scanner';

import type { Barcode } from 'react-native-vision-camera-barcode-scanner';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import type { RootStackParamList } from '@/navigation/types';
import { useTheme } from '@/theme/useTheme';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'QRScanner'
>;

function extractRecipeId(value: string): string | null {
  const match = /^cooknote:\/\/recipe\/([A-Za-z0-9_-]+)$/.exec(
    value.trim(),
  );

  return match?.[1] ?? null;
}

export function QRScannerScreen({
  navigation,
  route,
}: Props) {
  const { theme } = useTheme();

  const isFocused = useIsFocused();

  const device = useCameraDevice('back');

  const {
    hasPermission,
    canRequestPermission,
    requestPermission,
  } = useCameraPermission();

  const [appState, setAppState] = useState(AppState.currentState);
  const [scanError, setScanError] = useState<string | null>(null);
  const [permissionError, setPermissionError] =
    useState<string | null>(null);

  const hasScanned = useRef(false);
  const lastInvalidValue = useRef<string | null>(null);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      setAppState,
    );

    return () => subscription.remove();
  }, []);

  const handleBarcodeScanned = useCallback(
    (barcodes: Barcode[]) => {
      if (hasScanned.current) {
        return;
      }

      const barcode = barcodes[0];

      const value =
        barcode?.rawValue ?? barcode?.displayValue;

      if (!value) {
        if (lastInvalidValue.current !== '__unreadable__') {
          lastInvalidValue.current = '__unreadable__';
          setScanError(
            'Unable to read this QR code. Try again.',
          );
        }

        return;
      }

      const recipeId = extractRecipeId(value);

      if (!recipeId) {
        if (lastInvalidValue.current !== value) {
          lastInvalidValue.current = value;
          setScanError(
            'Invalid QR code. Scan a CookNote recipe QR code.',
          );
        }

        return;
      }

      hasScanned.current = true;
      lastInvalidValue.current = null;
      setScanError(null);

      navigation.navigate('JournalEntryForm', {
        ...(route.params?.entryId
          ? { entryId: route.params.entryId }
          : {}),
        scannedRecipeId: recipeId,
      });
    },
    [navigation, route.params?.entryId],
  );

  const handleScannerError = useCallback((error: Error) => {
    setScanError(
      `Scanner error: ${error.message}`,
    );
  }, []);

  const barcodeOutput = useBarcodeScannerOutput({
    barcodeFormats: ['qr-code'],
    onBarcodeScanned: handleBarcodeScanned,
    onError: handleScannerError,
  });

  const handlePermissionRequest = async () => {
    setPermissionError(null);

    try {
      const granted = await requestPermission();

      if (!granted) {
        setPermissionError(
          'Camera permission was not granted. Enable it in your device settings.',
        );
      }
    } catch {
      setPermissionError(
        'Unable to request camera permission.',
      );
    }
  };

  if (!hasPermission) {
    return (
      <View
        style={[
          styles.centered,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <AppText variant="title">
          Camera permission required
        </AppText>

        <AppText
          color={theme.colors.textSecondary}
          textAlign="center"
        >
          CookNote needs camera access to scan recipe QR codes.
        </AppText>

        {permissionError ? (
          <AppText
            color={theme.colors.danger}
            textAlign="center"
          >
            {permissionError}
          </AppText>
        ) : null}

        {canRequestPermission ? (
          <AppButton
            title="Grant camera permission"
            onPress={handlePermissionRequest}
          />
        ) : (
          <AppText
            color={theme.colors.textSecondary}
            textAlign="center"
          >
            Camera access is blocked. Open your device settings
            and allow camera access for CookNote.
          </AppText>
        )}

        <AppButton
          title="Cancel"
          variant="outline"
          onPress={() => navigation.goBack()}
        />
      </View>
    );
  }

  if (!device) {
    return (
      <View
        style={[
          styles.centered,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <AppText variant="title">
          Camera unavailable
        </AppText>

        <AppText
          color={theme.colors.textSecondary}
          textAlign="center"
        >
          No rear camera is available on this device.
        </AppText>

        <AppButton
          title="Go back"
          variant="outline"
          onPress={() => navigation.goBack()}
        />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <AppText variant="title">
        Scan recipe QR code
      </AppText>

      <AppText
        color={theme.colors.textSecondary}
        textAlign="center"
      >
        Place the CookNote recipe QR code inside the camera view.
      </AppText>

      <View style={styles.cameraContainer}>
        <Camera
          style={styles.camera}
          device={device}
          isActive={
            isFocused &&
            appState === 'active' &&
            !hasScanned.current
          }
          outputs={[barcodeOutput]}
        />
      </View>

      {scanError ? (
        <AppText
          color={theme.colors.danger}
          textAlign="center"
        >
          {scanError}
        </AppText>
      ) : null}

      <AppButton
        title="Cancel"
        variant="outline"
        onPress={() => navigation.goBack()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 18,
    alignItems: 'center',
  },

  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },

  cameraContainer: {
    width: '100%',
    flex: 1,
    minHeight: 280,
    overflow: 'hidden',
    borderRadius: 16,
  },

  camera: {
    flex: 1,
  },
});

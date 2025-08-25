import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { VStack } from '@/components/VStack';
import { ticketService } from '@/services/ticket';
import { BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { ActivityIndicator, Alert, Vibration } from 'react-native';

export default function ScanTicketScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanningEnabled, setScanningEnabled] = useState(true);
  const isHandlingScan = useRef(false); // 🔹 для синхронной блокировки

  if (!permission) {
    return (
      <VStack flex={1} justifyContent='center' alignItems='center'>
        <ActivityIndicator size={"large"} />
      </VStack>
    );
  }

  if (!permission.granted) {
    return (
      <VStack gap={20} flex={1} justifyContent='center' alignItems='center'>
        <Text>Camera access is required to scan tickets.</Text>
        <Button onPress={requestPermission}>Allow Camera Access</Button>
      </VStack>
    );
  }

  async function onBarcodeScanned({ data }: BarcodeScanningResult) {
    // 🔹 проверяем сразу, чтобы избежать дублей
    if (!scanningEnabled || isHandlingScan.current) return;
    isHandlingScan.current = true; // блокируем повтор

    try {
      Vibration.vibrate();

      const [ticket, owner] = data.split(",");
      const ticketId = parseInt(ticket.split(":")[1]);
      const ownerId = parseInt(owner.split(":")[1]);
      console.log('ticketID:', ticketId, "ownerID:", ownerId);

      await ticketService.validateOne(ticketId, ownerId);

      Alert.alert('Success', "Ticket validated successfully.", [
        {
          text: 'Ok',
          onPress: () => {
            // 🔹 включаем повторное сканирование только через задержку
            setTimeout(() => {
              setScanningEnabled(true);
              isHandlingScan.current = false;
            }, 1000);
          },
        },
      ]);

    } catch (error) {
      Alert.alert('Error', "Failed to validate ticket. Please try again.");
      setTimeout(() => {
        setScanningEnabled(true);
        isHandlingScan.current = false;
      }, 1000);
    }
  }

  return (
    <CameraView
      style={{ flex: 1 }}
      facing="back"
      onBarcodeScanned={scanningEnabled ? onBarcodeScanned : undefined} // 🔹 отключаем коллбэк
      barcodeScannerSettings={{
        barcodeTypes: ["qr"],
      }}
    />
  );
}

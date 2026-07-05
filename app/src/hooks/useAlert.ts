import { useState, useCallback } from 'react';
import { AlertType, AlertButton } from '../components/AppAlert';

interface AlertState {
  visible: boolean;
  type: AlertType;
  title: string;
  message?: string;
  buttons?: AlertButton[];
}

const INITIAL_STATE: AlertState = {
  visible: false,
  type: 'info',
  title: '',
  message: undefined,
  buttons: undefined,
};

export function useAlert() {
  const [alertState, setAlertState] = useState<AlertState>(INITIAL_STATE);

  const dismiss = useCallback(() => {
    setAlertState((prev) => ({ ...prev, visible: false }));
  }, []);

  const showAlert = useCallback(
    (type: AlertType, title: string, message?: string, buttons?: AlertButton[]) => {
      const resolvedButtons = buttons?.map((btn) => ({
        ...btn,
        onPress: () => {
          dismiss();
          btn.onPress?.();
        },
      }));
      setAlertState({ visible: true, type, title, message, buttons: resolvedButtons });
    },
    [dismiss],
  );

  const alert = {
    success: (title: string, message?: string, buttons?: AlertButton[]) =>
      showAlert('success', title, message, buttons),
    error: (title: string, message?: string, buttons?: AlertButton[]) =>
      showAlert('error', title, message, buttons),
    warning: (title: string, message?: string, buttons?: AlertButton[]) =>
      showAlert('warning', title, message, buttons),
    info: (title: string, message?: string, buttons?: AlertButton[]) =>
      showAlert('info', title, message, buttons),
  };

  return { alertState, dismiss, alert };
}

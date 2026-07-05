import { useState } from 'react';

type ToastType = 'success' | 'error' | 'warning';

interface ToastState {
  visible: boolean;
  message: string;
  type: ToastType;
}

export const useToast = () => {
  const [toastState, setToastState] = useState<ToastState>({
    visible: false,
    message: '',
    type: 'success',
  });

  const show = (message: string, type: ToastType = 'success') => {
    setToastState({
      visible: true,
      message,
      type,
    });
  };

  const success = (message: string) => show(message, 'success');
  const error = (message: string) => show(message, 'error');
  const warning = (message: string) => show(message, 'warning');

  const hide = () => {
    setToastState(prev => ({ ...prev, visible: false }));
  };

  return {
    toastState,
    toast: { success, error, warning, show },
    hide,
  };
};

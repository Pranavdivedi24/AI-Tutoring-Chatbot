
import { getUser, getChat, getPendingActions, clearPendingActions } from './storageService';

export const syncDataWithServer = async () => {
  const user = getUser();
  const chatHistory = getChat();
  const pendingActions = getPendingActions();

  if (!user && pendingActions.length === 0) return;

  try {
    const response = await fetch('/api/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        user,
        chatHistory,
        pendingActions,
      }),
    });

    if (response.ok) {
      const result = await response.json();
      console.log('Sync successful:', result);
      clearPendingActions();
      return true;
    } else {
      console.error('Sync failed:', response.statusText);
      return false;
    }
  } catch (error) {
    console.error('Sync error:', error);
    return false;
  }
};

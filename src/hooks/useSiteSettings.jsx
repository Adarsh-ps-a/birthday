import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getStoryStore, STORE_UPDATED_EVENT } from '../services/localStore';

const SiteSettingsContext = createContext(null);

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => getStoryStore().settings);

  const refreshSettings = useCallback(() => {
    setSettings(getStoryStore().settings);
  }, []);

  useEffect(() => {
    const onStoreChange = () => refreshSettings();
    window.addEventListener(STORE_UPDATED_EVENT, onStoreChange);
    window.addEventListener('storage', onStoreChange);
    return () => {
      window.removeEventListener(STORE_UPDATED_EVENT, onStoreChange);
      window.removeEventListener('storage', onStoreChange);
    };
  }, [refreshSettings]);

  useEffect(() => {
    if (settings?.wife_name && settings.wife_name !== '[Her Name]') {
      document.title = `Happy Birthday, ${settings.wife_name}`;
    } else {
      document.title = 'A Birthday Story';
    }
  }, [settings?.wife_name]);

  return (
    <SiteSettingsContext.Provider
      value={{
        settings,
        loading: false,
        error: null,
        refreshSettings,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    throw new Error('useSiteSettings must be used inside SiteSettingsProvider');
  }
  return ctx;
}

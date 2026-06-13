import { createContext, useContext, useState, useEffect } from "react";
import SettingsService from "../services/settings.service";

const SettingsContext = createContext({
  shop_name: "P-SNKRS",
  shop_email: "",
  shop_phone: "",
  shop_address: "",
});

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({
    shop_name: "P-SNKRS",
    shop_email: "",
    shop_phone: "",
    shop_address: "",
  });

  useEffect(() => {
    SettingsService.getShopSettings()
      .then(data => { if (data) setSettings(data); })
      .catch(() => {});
  }, []);

  return (
    <SettingsContext.Provider value={settings}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}

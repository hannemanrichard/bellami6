"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { settingsApplicationService } from "./services/settingsApplicationService";
import type { SettingKey } from "../domain";

const SETTINGS_QUERY_KEY = ["settings"];

export const useSettings = () => {
  return useQuery({
    queryKey: SETTINGS_QUERY_KEY,
    queryFn: () => settingsApplicationService.getAllSettings(),
  });
};

export const useAnalyticsSettings = () => {
  return useQuery({
    queryKey: [...SETTINGS_QUERY_KEY, "analytics"],
    queryFn: () => settingsApplicationService.getAnalyticsSettings(),
  });
};

export const useSettingsMap = () => {
  return useQuery({
    queryKey: [...SETTINGS_QUERY_KEY, "map"],
    queryFn: () => settingsApplicationService.getSettingsMap(),
  });
};

export const useUpdateSetting = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ key, value }: { key: SettingKey; value: string | null }) =>
      settingsApplicationService.updateSetting(key, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
    },
  });
};


"use client";

import { useState } from "react";
import { useAnalyticsSettings, useUpdateSetting } from "../application";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useToast } from "@/shared/hooks/use-toast";
import type { SettingKey } from "../domain";

const SETTING_LABELS: Record<SettingKey, { label: string; placeholder: string }> = {
  facebook_pixel_id: {
    label: "Facebook Pixel ID",
    placeholder: "Enter your Facebook Pixel ID",
  },
  tiktok_pixel_id: {
    label: "TikTok Pixel ID(s)",
    placeholder: "One or more IDs, comma-separated (e.g. ABC123, DEF456)",
  },
  google_analytics_id: {
    label: "Google Analytics ID",
    placeholder: "Enter your Google Analytics ID (GA4)",
  },
  microsoft_clarity_id: {
    label: "Microsoft Clarity ID",
    placeholder: "Enter your Microsoft Clarity Project ID",
  },
  meta_conversion_api_access_token: {
    label: "Meta Conversion API Access Token",
    placeholder: "Enter your Meta Conversion API access token",
  },
};

export const SettingsManagementView = () => {
  const { data: settings, isLoading } = useAnalyticsSettings();
  const updateMutation = useUpdateSetting();
  const { toast } = useToast();
  const [localValues, setLocalValues] = useState<Record<string, string>>({});

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const handleChange = (key: string, value: string) => {
    setLocalValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (key: SettingKey) => {
    const value = localValues[key] ?? settings?.find((s) => s.key === key)?.value ?? null;
    
    try {
      await updateMutation.mutateAsync({
        key,
        value: value || null,
      });
      
      toast({
        title: "Setting updated",
        description: `${SETTING_LABELS[key].label} has been updated successfully.`,
      });
      
      // Clear local value after successful save
      setLocalValues((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to update setting. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analytics Settings</h1>
        <p className="text-muted-foreground mt-2">
          Manage your analytics and tracking pixels
        </p>
      </div>

      <div className="grid gap-6">
        {settings?.map((setting) => {
          const key = setting.key as SettingKey;
          const label = SETTING_LABELS[key];
          const currentValue = localValues[key] ?? setting.value ?? "";
          const isDirty = localValues[key] !== undefined && localValues[key] !== (setting.value ?? "");

          if (!label) return null;

          return (
            <Card key={setting.key}>
              <CardHeader>
                <CardTitle>{label.label}</CardTitle>
                {setting.description && (
                  <CardDescription>{setting.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor={setting.key}>{label.label}</Label>
                    <Input
                      id={setting.key}
                      type={setting.key === "meta_conversion_api_access_token" ? "password" : "text"}
                      value={currentValue}
                      onChange={(e) => handleChange(setting.key, e.target.value)}
                      placeholder={label.placeholder}
                      disabled={updateMutation.isPending}
                    />
                  </div>
                  <Button
                    onClick={() => handleSave(key)}
                    disabled={!isDirty || updateMutation.isPending}
                  >
                    {updateMutation.isPending ? "Saving..." : "Save"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};


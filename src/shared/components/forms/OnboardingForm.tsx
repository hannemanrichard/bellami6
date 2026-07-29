"use client";

import { Button } from "@/shared/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import { Input } from "@/shared/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { useToast } from "@/shared/hooks/use-toast";
import { useAuth } from "@clerk/nextjs";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useTranslations } from "next-intl";
import logger from "@/shared/utils/logger";

// Create i18n-aware form schema
const createFormSchema = (t: (key: string) => string) =>
  z.object({
    personalInfo: z.object({
      dateOfBirth: z.date({
        required_error: t("forms.validation.dateOfBirthRequired"),
        invalid_type_error: t("forms.validation.invalidDate"),
      }),
      gender: z.enum(["male", "female"], {
        required_error: t("forms.validation.genderRequired"),
      }),
      background: z
        .string()
        .min(2, t("forms.validation.backgroundMin").replace("{min}", "2")),
    }),
    socialLinks: z
      .object({
        linkedIn: z.string().url(t("forms.validation.invalidUrl")).optional(),
        instagram: z.string().url(t("forms.validation.invalidUrl")).optional(),
        tiktok: z.string().url(t("forms.validation.invalidUrl")).optional(),
      })
      .optional(),
    referralSource: z
      .object({
        source: z.string().optional(),
      })
      .optional(),
  });

export function OnboardingForm() {
  const { toast } = useToast();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const { getToken } = useAuth();
  const t = useTranslations();

  const formSchema = createFormSchema(t);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      personalInfo: {
        dateOfBirth: undefined,
        gender: undefined,
        background: "",
      },
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      logger.debug("Submitting form data:", values);

      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${await getToken()}`,
        },
        body: JSON.stringify({
          personalInfo: {
            ...values.personalInfo,
            dateOfBirth: values.personalInfo.dateOfBirth.toISOString(),
          },
          socialLinks: values.socialLinks,
          referralSource: values.referralSource,
        }),
      });

      logger.debug("API response status:", response.status);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || t("messages.error.generic"));
      }

      toast({
        title: t("messages.success.onboardingComplete"),
        description: t("messages.success.onboardingReady"),
      });

      router.push("/dashboard");
    } catch (error) {
      logger.error(
        "Onboarding error",
        error instanceof Error ? error : new Error(String(error))
      );
      toast({
        title: t("messages.error.generic"),
        description:
          error instanceof Error ? error.message : t("messages.error.generic"),
        variant: "destructive",
      });
    }
  }

  const nextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8 p-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">
          {t("onboarding.title")}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t("onboarding.description")}
        </p>
      </div>

      {/* Progress indicator */}
      <div className="flex items-center justify-center space-x-4">
        {[1, 2, 3].map((step) => (
          <div
            key={step}
            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
              step <= currentStep
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground"
            }`}
          >
            {step}
          </div>
        ))}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">
                {t("onboarding.step1.title")}
              </h2>

              <FormField
                control={form.control}
                name="personalInfo.dateOfBirth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("forms.labels.dateOfBirth")}</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        value={
                          field.value
                            ? field.value.toISOString().split("T")[0]
                            : ""
                        }
                        onChange={(e) =>
                          field.onChange(new Date(e.target.value))
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="personalInfo.gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("forms.labels.gender")}</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue
                            placeholder={t("forms.placeholders.selectGender")}
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="male">
                          {t("forms.options.male")}
                        </SelectItem>
                        <SelectItem value="female">
                          {t("forms.options.female")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="personalInfo.background"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("forms.labels.background")}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("forms.placeholders.enterBackground")}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      {t("forms.descriptions.background")}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">
                {t("onboarding.step2.title")}
              </h2>

              <FormField
                control={form.control}
                name="socialLinks.linkedIn"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>LinkedIn</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("forms.placeholders.enterLinkedIn")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="socialLinks.instagram"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Instagram</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("forms.placeholders.enterInstagram")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="socialLinks.tiktok"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>TikTok</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("forms.placeholders.enterTikTok")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">
                {t("onboarding.step3.title")}
              </h2>

              <FormField
                control={form.control}
                name="referralSource.source"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("forms.labels.referralSource")}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t(
                          "forms.placeholders.enterReferralSource"
                        )}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      {t("forms.descriptions.referralSource")}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          )}

          <div className="flex justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1}
            >
              {t("actions.previous")}
            </Button>

            {currentStep < 3 ? (
              <Button type="button" onClick={nextStep}>
                {t("actions.next")}
              </Button>
            ) : (
              <Button type="submit">{t("actions.complete")}</Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}

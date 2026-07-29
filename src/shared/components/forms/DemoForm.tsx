"use client";

import { Button } from "@/shared/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import { Input } from "@/shared/components/ui/input";
import { useToast } from "@/shared/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { createProductFormSchema } from "@/features/products/domain/validations-i18n";
import logger from "@/shared/utils/logger";

export function DemoForm() {
  const { toast } = useToast();
  const t = useTranslations();

  // Create the i18n-aware schema
  const formSchema = createProductFormSchema(t);

  const form = useForm<typeof formSchema._type>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "",
      retail_price: 0,
      wholesale_price: 0,
      retail_commission: 0,
      wholesale_commission: 0,
      weight: 0,
      thumbnail: "",
      library: [],
    },
  });

  const onSubmit = (values: typeof formSchema._type) => {
    logger.debug("Form values:", values);
    toast({
      title: t("messages.success.saved"),
      description: t("messages.success.created"),
    });
  };

  return (
    <div className="max-w-md mx-auto p-6 space-y-6">
      <h2 className="text-2xl font-bold text-center">
        {t("forms.demo.title")}
      </h2>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("forms.labels.name")}</FormLabel>
                <FormControl>
                  <Input
                    placeholder={t("forms.placeholders.enterName")}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("forms.labels.description")}</FormLabel>
                <FormControl>
                  <Input
                    placeholder={t("forms.placeholders.enterDescription")}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="retail_price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("forms.labels.price")}</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    placeholder={t("forms.placeholders.enterPrice")}
                    {...field}
                    onChange={(e) =>
                      field.onChange(parseFloat(e.target.value) || 0)
                    }
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-4">
            <Button type="submit" className="flex-1">
              {t("actions.save")}
            </Button>
            <Button type="button" variant="outline" className="flex-1">
              {t("actions.cancel")}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}

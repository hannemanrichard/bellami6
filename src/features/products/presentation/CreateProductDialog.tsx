"use client";

import { useMemo, useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { ScrollArea } from "@/shared/components/ui/scroll-area";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/components/ui/form";
import { Textarea } from "@/shared/components/ui/textarea";
import { UploadArea } from "@/shared/components/ui/upload-area";
import { useCreateProduct } from "../application";
import type {
  CreateProductPayload,
  CreateProductVariantInput,
} from "../application/services/productApplicationService";

const hexColorRegex = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

const variantSchema = z.object({
  color: z.string().trim().min(1, "Color is required"),
  colorHex: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || hexColorRegex.test(val),
      "Color hex must be a valid hex value (e.g. #000000)"
    ),
  size: z.string().trim().optional(),
  initialQuantity: z.coerce.number().int().min(0, "Quantity must be 0 or more"),
});

const priceSchema = z.coerce.number().min(0, "Must be zero or more");

const formSchema = z.object({
  name: z.string().trim().min(1, "Product name is required"),
  retail_price: priceSchema,
  retail_price_2: priceSchema.optional(),
  retail_price_3: priceSchema.optional(),
  description: z.string().trim().optional(),
  category: z.string().trim().optional(),
  thumbnail: z.string().optional(),
  variants: z
    .array(variantSchema)
    .min(1, "Add at least one variant for this product"),
});

type FormValues = z.infer<typeof formSchema>;

const defaultValues: FormValues = {
  name: "",
  retail_price: 0,
  retail_price_2: undefined,
  retail_price_3: undefined,
  description: "",
  category: "",
  thumbnail: "",
  variants: [
    {
      color: "",
      colorHex: "",
      size: "",
      initialQuantity: 0,
    },
  ],
};

interface CreateProductDialogProps {
  onProductCreated?: (productId: number) => void;
}

export const CreateProductDialog = ({
  onProductCreated,
}: CreateProductDialogProps) => {
  const [open, setOpen] = useState(false);
  const createProductMutation = useCreateProduct();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
    mode: "onChange",
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = form;

  const variants = useFieldArray({
    control,
    name: "variants",
  });

  const isBusy = useMemo(
    () => createProductMutation.isPending || isSubmitting,
    [createProductMutation.isPending, isSubmitting]
  );
  const onSubmit = (values: FormValues) => {
    const payload: CreateProductPayload = {
      product: {
        name: values.name.trim(),
        retail_price: Number(values.retail_price),
        retail_price_2:
          values.retail_price_2 != null
            ? Number(values.retail_price_2)
            : undefined,
        retail_price_3:
          values.retail_price_3 != null
            ? Number(values.retail_price_3)
            : undefined,
        description: values.description?.trim() || undefined,
        category: values.category?.trim() || undefined,
        thumbnail: values.thumbnail?.trim() || undefined,
      },
      items: values.variants.map<CreateProductVariantInput>((variant) => ({
        color: variant.color.trim(),
        colorHex: variant.colorHex?.trim() || undefined,
        size: variant.size?.trim() || undefined,
        product: values.name.trim(),
        thumbnail: undefined,
        cog: undefined,
        initialQuantity: Number(variant.initialQuantity ?? 0),
      })),
    };

    createProductMutation.mutate(payload, {
      onSuccess: (result) => {
        const productId = result.product.id;
        onProductCreated?.(productId);
        reset(defaultValues);
        setOpen(false);
      },
    });
  };

  const handleAddVariant = () => {
    variants.append({
      color: "",
      colorHex: "",
      size: "",
      initialQuantity: 0,
    });
  };

  const disableSubmit =
    isBusy || !form.formState.isDirty || !form.formState.isValid;

  return (
    <>
      <Button variant="default" onClick={() => setOpen(true)}>
        Create product
      </Button>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) {
            reset(defaultValues);
          }
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
          <DialogHeader className="shrink-0 pb-4">
            <DialogTitle className="text-2xl font-semibold">
              Create product
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground mt-1.5">
              Define the base product information and initialise variant
              inventory.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col flex-1 min-h-0"
            >
              <div className="flex-1 min-h-0 overflow-y-auto pr-4">
                <div className="space-y-6">
                  <div className="rounded-lg border bg-card p-6 shadow-sm">
                    <h3 className="text-lg font-semibold mb-4">
                      Product Information
                    </h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      <FormField
                        control={control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">
                              Product name
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g. Cashmere Coat"
                                className="h-10"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">
                              Category
                            </FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Optional category"
                                className="h-10"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={control}
                        name="retail_price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">
                              Retail price (1 unit)
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min={0}
                                step="0.01"
                                value={
                                  field.value === undefined ? "" : field.value
                                }
                                onChange={(event) =>
                                  field.onChange(event.target.value)
                                }
                                placeholder="0.00"
                                className="h-10"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={control}
                        name="retail_price_2"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">
                              Price per unit (2 units)
                            </FormLabel>
                            <FormDescription className="text-xs">
                              Optional discounted price per unit
                            </FormDescription>
                            <FormControl>
                              <Input
                                type="number"
                                min={0}
                                step="0.01"
                                value={
                                  field.value === undefined ? "" : field.value
                                }
                                onChange={(event) =>
                                  field.onChange(event.target.value)
                                }
                                placeholder="Optional"
                                className="h-10"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={control}
                        name="retail_price_3"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-sm font-medium">
                              Price per unit (3 units)
                            </FormLabel>
                            <FormDescription className="text-xs">
                              Optional price per unit for bulk orders
                            </FormDescription>
                            <FormControl>
                              <Input
                                type="number"
                                min={0}
                                step="0.01"
                                value={
                                  field.value === undefined ? "" : field.value
                                }
                                onChange={(event) =>
                                  field.onChange(event.target.value)
                                }
                                placeholder="Optional"
                                className="h-10"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={control}
                        name="description"
                        render={({ field }) => (
                          <FormItem className="md:col-span-2">
                            <FormLabel className="text-sm font-medium">
                              Description
                            </FormLabel>
                            <FormControl>
                              <Textarea
                                rows={3}
                                placeholder="Short description for internal reference"
                                className="resize-none"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={control}
                        name="thumbnail"
                        render={({ field }) => (
                          <FormItem className="md:col-span-2">
                            <FormLabel className="text-sm font-medium">
                              Product Thumbnail
                            </FormLabel>
                            <FormDescription className="text-xs">
                              Upload a thumbnail image for this product
                              (optional)
                            </FormDescription>
                            <FormControl>
                              <UploadArea
                                endpoint="productImage"
                                alt="Product thumbnail preview"
                                value={field.value ?? ""}
                                onChange={(url) => {
                                  field.onChange(url);
                                  field.onBlur();
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className="rounded-lg border bg-card p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold">Variants</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Define colour and size combinations with their initial
                          inventory.
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={handleAddVariant}
                        disabled={isBusy}
                        className="h-9"
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add variant
                      </Button>
                    </div>

                    <ScrollArea className="h-[400px] rounded-md border bg-muted/30">
                      <div className="min-w-[700px] divide-y">
                        {variants.fields.map((field, index) => (
                          <div
                            key={field.id}
                            className="flex items-start gap-4 px-4 py-4 hover:bg-muted/50 transition-colors"
                          >
                            <div className="grid flex-1 gap-3 md:grid-cols-4">
                              <FormField
                                control={control}
                                name={`variants.${index}.color`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel className="text-xs font-medium">
                                      Color
                                    </FormLabel>
                                    <FormControl>
                                      <Input
                                        placeholder="e.g. Navy"
                                        className="h-9"
                                        {...field}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={control}
                                name={`variants.${index}.colorHex`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel className="text-xs font-medium">
                                      Color hex
                                    </FormLabel>
                                    <FormControl>
                                      <Input
                                        placeholder="#000000"
                                        className="h-9 font-mono text-sm"
                                        {...field}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={control}
                                name={`variants.${index}.size`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel className="text-xs font-medium">
                                      Size
                                    </FormLabel>
                                    <FormControl>
                                      <Input
                                        placeholder="Optional size"
                                        className="h-9"
                                        {...field}
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={control}
                                name={`variants.${index}.initialQuantity`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel className="text-xs font-medium">
                                      Initial inventory
                                    </FormLabel>
                                    <FormControl>
                                      <Input
                                        type="number"
                                        min={0}
                                        value={
                                          field.value === undefined
                                            ? ""
                                            : field.value
                                        }
                                        onChange={(event) =>
                                          field.onChange(event.target.value)
                                        }
                                        placeholder="0"
                                        className="h-9"
                                      />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="mt-7 h-9 w-9 text-destructive hover:text-destructive hover:bg-destructive/10"
                              onClick={() => variants.remove(index)}
                              disabled={variants.fields.length === 1 || isBusy}
                              aria-label="Remove variant"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </div>
              </div>

              <DialogFooter className="mt-6 shrink-0 border-t pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    reset(defaultValues);
                    setOpen(false);
                  }}
                  disabled={isBusy}
                  className="h-10"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={disableSubmit}
                  className="h-10 min-w-[120px]"
                >
                  {isBusy ? "Creating..." : "Create product"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
};

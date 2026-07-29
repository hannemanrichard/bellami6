"use client";

import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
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
import { useCreateProductItem } from "../application";

const hexColorRegex = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

const formSchema = z.object({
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

type FormValues = z.infer<typeof formSchema>;

interface AddProductVariantDialogProps {
  productId: number;
  productName: string;
}

export const AddProductVariantDialog = ({
  productId,
  productName,
}: AddProductVariantDialogProps) => {
  const [open, setOpen] = useState(false);
  const createVariantMutation = useCreateProductItem();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      color: "",
      colorHex: "",
      size: "",
      initialQuantity: 0,
    },
    mode: "onChange",
  });

  const {
    handleSubmit,
    reset,
    formState: { isDirty, isValid, isSubmitting },
  } = form;

  const isBusy = createVariantMutation.isPending || isSubmitting;

  const onSubmit = (values: FormValues) => {
    createVariantMutation.mutate(
      {
        productId,
        variant: {
          color: values.color.trim(),
          colorHex: values.colorHex?.trim() || undefined,
          size: values.size?.trim() || undefined,
          product: productName.trim(),
          cog: undefined,
          thumbnail: undefined,
          initialQuantity: Number(values.initialQuantity ?? 0),
        },
      },
      {
        onSuccess: () => {
          reset({
            color: "",
            colorHex: "",
            size: "",
            initialQuantity: 0,
          });
          setOpen(false);
        },
      }
    );
  };

  const disableSubmit = isBusy || !isDirty || !isValid;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          reset({
            color: "",
            colorHex: "",
            size: "",
            initialQuantity: 0,
          });
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="secondary">
          <Plus className="mr-2 h-4 w-4" />
          Add variant
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add variant</DialogTitle>
          <DialogDescription>
            Create a new variant for {productName} and seed its initial inventory.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Color</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Black" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="colorHex"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Color hex</FormLabel>
                  <FormControl>
                    <Input placeholder="#000000" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="size"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Size</FormLabel>
                  <FormControl>
                    <Input placeholder="Optional size" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="initialQuantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Initial inventory</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={0}
                      value={field.value === undefined ? "" : field.value}
                      onChange={(event) => field.onChange(event.target.value)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  reset({
                    color: "",
                    colorHex: "",
                    size: "",
                    initialQuantity: 0,
                  });
                  setOpen(false);
                }}
                disabled={isBusy}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={disableSubmit}>
                {isBusy ? "Adding..." : "Add variant"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};


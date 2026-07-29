import { useMemo } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/components/ui/table";
import { Badge } from "@/shared/components/ui/badge";
import { cn } from "@/shared/utils/utils";
import type { ProductItemEntity } from "../domain";

interface VariantAvailabilityTableProps {
  items: ProductItemEntity[];
  lowStockThreshold?: number;
}

type ColorGroup = {
  color: string;
  colorHex?: string;
  variants: Array<{
    id: number;
    size?: string;
    quantity?: number;
    thumbnail?: string;
  }>;
};

const groupVariants = (items: ProductItemEntity[]): ColorGroup[] => {
  const grouped = items.reduce<Record<string, ColorGroup>>((acc, item) => {
    const colorKey = item.color ?? "Unspecified";
    if (!acc[colorKey]) {
      acc[colorKey] = {
        color: colorKey,
        colorHex: item.colorHex ?? undefined,
        variants: [],
      };
    }

    acc[colorKey].variants.push({
      id: item.id,
      size: item.size ?? undefined,
      quantity: item.quantity ?? undefined,
      thumbnail: item.thumbnail ?? undefined,
    });

    if (!acc[colorKey].colorHex && item.colorHex) {
      acc[colorKey].colorHex = item.colorHex;
    }

    return acc;
  }, {});

  return Object.values(grouped).map((group) => ({
    ...group,
    variants: group.variants.sort((a, b) => (a.size ?? "").localeCompare(b.size ?? "")),
  }));
};

export const VariantAvailabilityTable = ({
  items,
  lowStockThreshold = 3,
}: VariantAvailabilityTableProps) => {
  const groups = useMemo(() => groupVariants(items), [items]);

  if (groups.length === 0) {
    return (
      <div className="rounded-lg border bg-muted/20 p-6 text-center text-sm text-muted-foreground">
        No variants found for this product.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <div key={group.color} className="space-y-4 rounded-lg border p-4">
          <div className="flex items-center gap-3">
            {group.colorHex ? (
              <span
                className="h-4 w-4 rounded-full border"
                style={{ backgroundColor: group.colorHex }}
                aria-hidden="true"
              />
            ) : null}
            <div>
              <p className="text-sm font-medium capitalize">{group.color}</p>
              <p className="text-xs text-muted-foreground">
                {group.variants.length} size{group.variants.length > 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Size</TableHead>
                <TableHead className="text-right">Available</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {group.variants.map((variant) => {
                const quantity = variant.quantity ?? 0;
                const isLowStock = quantity <= lowStockThreshold;
                return (
                  <TableRow key={variant.id}>
                    <TableCell className={cn("font-medium", !variant.size && "text-muted-foreground")}>
                      {variant.size ?? "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant={isLowStock ? "destructive" : "outline"}>
                        {quantity}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      ))}
    </div>
  );
};


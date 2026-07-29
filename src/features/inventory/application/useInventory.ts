import {
  useStandardMutation,
  useStandardQuery,
} from "@/shared/hooks/useReactQuery";
import type {
  InventoryAdjustmentInput,
  InventoryPhaseDetailFilter,
  InventorySoldUnitsDateRange,
} from "../domain";
import { inventoryApplicationService } from "./services/inventoryApplicationService";

const inventoryKey = ["inventory"];
const productInventoryKey = (productId: number) => [
  ...inventoryKey,
  "product",
  productId.toString(),
];
const itemInventoryKey = (itemId: number) => [
  ...inventoryKey,
  "item",
  itemId.toString(),
];
const productPhaseKey = (productId: number) => [
  ...inventoryKey,
  "phases",
  productId.toString(),
];
const productPhaseDetailsKey = (
  productId: number,
  filter: InventoryPhaseDetailFilter
) => {
  return [
    ...inventoryKey,
    "phase-details",
    productId.toString(),
    JSON.stringify(filter),
  ];
};
const soldUnitsByDateRangeKey = (range: InventorySoldUnitsDateRange) => [
  ...inventoryKey,
  "sold-units",
  range.fromDate,
  range.toDate,
];

export const useProductInventory = (productId: number) => {
  return useStandardQuery(
    productInventoryKey(productId),
    () => inventoryApplicationService.getInventoryByProduct(productId),
    {
      enabled: productId > 0,
      staleTime: 30 * 1000,
    }
  );
};

export const useItemInventory = (itemId: number) => {
  return useStandardQuery(
    itemInventoryKey(itemId),
    () => inventoryApplicationService.getInventoryByItem(itemId),
    {
      enabled: itemId > 0,
      staleTime: 30 * 1000,
    }
  );
};

export const useProductInventoryPhases = (productId: number) => {
  return useStandardQuery(
    productPhaseKey(productId),
    () => inventoryApplicationService.getInventoryPhaseSummary(productId),
    {
      enabled: productId > 0,
      staleTime: 30 * 1000,
    }
  );
};

export const useProductInventoryPhaseDetails = (
  productId: number,
  filter: InventoryPhaseDetailFilter
) => {
  return useStandardQuery(
    productPhaseDetailsKey(productId, filter),
    () =>
      inventoryApplicationService.getInventoryPhaseDetails(productId, filter),
    {
      enabled: productId > 0,
      staleTime: 30 * 1000,
      placeholderData: [],
    }
  );
};

export const useSoldUnitsByDateRange = (range: InventorySoldUnitsDateRange) => {
  const hasValidRange = Boolean(range.fromDate && range.toDate);
  return useStandardQuery(
    soldUnitsByDateRangeKey(range),
    () => inventoryApplicationService.getNumberOfUnitsSoldByDateRange(range),
    {
      enabled: hasValidRange,
      staleTime: 30 * 1000,
    }
  );
};

export const useUpdateInventoryQuantity = () => {
  return useStandardMutation(
    ({ inventoryId, quantity }: { inventoryId: number; quantity: number }) =>
      inventoryApplicationService.updateInventoryQuantity(
        inventoryId,
        quantity
      ),
    {
      invalidateQueries: [inventoryKey],
      successMessage: "Inventory updated",
      errorMessage: "Failed to update inventory",
    }
  );
};

export const useBulkAdjustInventory = () => {
  return useStandardMutation(
    ({
      productId,
      adjustments,
    }: {
      productId: number;
      adjustments: InventoryAdjustmentInput[];
    }) =>
      inventoryApplicationService.bulkAdjustProductInventory(
        productId,
        adjustments
      ),
    {
      invalidateQueries: [inventoryKey],
      successMessage: "Inventory adjusted",
      errorMessage: "Failed to adjust inventory",
    }
  );
};

export const useRefreshPhaseDetailsView = () => {
  return useStandardMutation(
    () => inventoryApplicationService.refreshPhaseDetailsView(),
    {
      invalidateQueries: [inventoryKey],
      successMessage: "Inventory phase details refreshed",
      errorMessage: "Failed to refresh inventory phase details",
    }
  );
};

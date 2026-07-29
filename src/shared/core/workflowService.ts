import { affiliateApplicationService } from "../../features/affiliates/application/services/affiliateApplicationService";
import { LeadsApplicationService } from "../../features/leads/application/services/";
import { SupabaseLeadHopService } from "../../features/leads/data/leadHopService";
import { SupabaseLeadItemService } from "../../features/leads/data/leadItemService";
import { SupabaseLeadsService } from "../../features/leads/data/leadsService";
import type {
  CreateLeadRequest,
  LeadEntity,
} from "../../features/leads/domain/entities";
import { payoutsApplicationService } from "../../features/payouts/application/services/payoutsApplicationService";
import type { CreateCommissionRequest } from "../../features/payouts/domain/requests";
import { ProductApplicationService } from "../../features/products/application/services/productApplicationService";
import { SupabaseProductImagesService } from "../../features/products/data/productImagesService";
import { SupabaseProductItemsService } from "../../features/products/data/productItemsService";
import { SupabaseProductService } from "../../features/products/data/productService";
import type {
  ProductCommissionInfo,
  ProductItemEntity,
} from "../../features/products/domain/entities";
import logger from "../utils/logger";

// Types for the workflow service
export interface LeadFormValues {
  firstname?: string;
  lastname?: string;
  phone?: string;
  wilaya?: string;
  commune?: string;
  stopdesk?: boolean;
  agency?: string;
  notes?: string;
  wholesale?: boolean;
  items: Array<{
    product: string;
    color: string;
    size?: string;
    qty: number;
    price: number;
  }>;
}

export interface WorkflowServiceResponse<T> {
  data: T | null;
  error: Error | null;
}

export class WorkflowService {
  private productApplicationService: ProductApplicationService;
  private leadApplicationService: LeadsApplicationService;

  constructor() {
    // Initialize product application service with required dependencies
    const productRepository = new SupabaseProductService();
    const productImagesRepository = new SupabaseProductImagesService();
    const productItemsRepository = new SupabaseProductItemsService();

    this.productApplicationService = new ProductApplicationService(
      productRepository,
      productImagesRepository,
      productItemsRepository
    );

    // Initialize lead application service with required dependencies
    const leadRepository = new SupabaseLeadsService();
    const leadItemRepository = new SupabaseLeadItemService();
    const leadHopRepository = new SupabaseLeadHopService();

    this.leadApplicationService = new LeadsApplicationService(
      leadRepository,
      leadItemRepository,
      leadHopRepository
    );
  }

  /**
   * Create a lead with all associated items and commissions
   * This method replicates the functionality from examples/service.ts createLead method
   * but uses only application services from the features folder
   */
  async createLead(
    leadFormData: LeadFormValues,
    partnerId: number
  ): Promise<WorkflowServiceResponse<LeadEntity>> {
    try {
      logger.info(`Starting lead creation workflow for partner ${partnerId}`);

      // Step 1: Validate partner exists
      await this.validatePartner(partnerId);

      // Step 2: Get product name for the first item (for lead record)
      const productName = await this.getProductName(
        leadFormData.items[0].product
      );
      if (!productName) {
        return {
          data: null,
          error: new Error(
            `Product not found for ID: ${leadFormData.items[0].product}`
          ),
        };
      }

      // Step 3: Create the lead
      const leadData: CreateLeadRequest = {
        firstName: leadFormData.firstname,
        lastName: leadFormData.lastname,
        phone: leadFormData.phone,
        wilaya: leadFormData.wilaya,
        commune: leadFormData.commune,
        product: productName,
        comment: this.buildComment(leadFormData),
        partnerId: partnerId,
        channel: "affiliate",
        isWholesale: leadFormData.wholesale,
        status: "pending",
      };

      const createdLead =
        await this.leadApplicationService.createLead(leadData);
      logger.info(`Lead created successfully: ${createdLead.id}`);

      // Step 4: Create lead items
      await this.createLeadItems(
        createdLead.id,
        leadFormData.items,
        leadFormData.wholesale
      );

      // Step 5: Calculate and create commissions
      await this.createCommissions(
        createdLead.id,
        partnerId,
        leadFormData.items,
        leadFormData.wholesale
      );

      logger.info(
        `Lead creation workflow completed successfully for lead ${createdLead.id}`
      );
      return { data: createdLead, error: null };
    } catch {
      logger.error(
        "Lead creation workflow failed",
        error instanceof Error ? error : undefined
      );
      return {
        data: null,
        error:
          error instanceof Error ? error : new Error("Unknown error occurred"),
      };
    }
  }

  /**
   * Validate that the partner exists
   */
  private async validatePartner(partnerId: number): Promise<void> {
    try {
      await affiliateApplicationService.getAffiliateById(partnerId);
    } catch {
      throw new Error(`Partner with ID ${partnerId} not found`);
    }
  }

  /**
   * Get product name by ID
   */
  private async getProductName(productId: string): Promise<string | null> {
    try {
      const product = await this.productApplicationService.getProductById(
        parseInt(productId)
      );
      return product.name;
    } catch {
      logger.error(
        `Failed to get product name for ID ${productId}`,
        error instanceof Error ? error : undefined
      );
      return null;
    }
  }

  /**
   * Build comment string from form data
   */
  private buildComment(leadFormData: LeadFormValues): string {
    const parts: string[] = [];

    if (leadFormData.stopdesk && leadFormData.agency) {
      parts.push(`stopdesk ${leadFormData.agency}`);
    }

    if (leadFormData.notes) {
      parts.push(leadFormData.notes);
    }

    return parts.join(" ");
  }

  /**
   * Create lead items with proper validation
   */
  private async createLeadItems(
    leadId: number,
    items: LeadFormValues["items"],
    isWholesale: boolean = false
  ): Promise<void> {
    try {
      const leadItems = await Promise.all(
        items.map(async (item) => {
          // Find matching product items
          const productItems =
            await this.productApplicationService.getProductItems(
              parseInt(item.product)
            );

          // Filter by color
          let matchingItems = productItems.filter(
            (productItem: ProductItemEntity) => productItem.color === item.color
          );

          // For non-wholesale, also filter by size
          if (!isWholesale && item.size) {
            matchingItems = matchingItems.filter(
              (productItem: ProductItemEntity) => productItem.size === item.size
            );
          }

          if (matchingItems.length === 0) {
            throw new Error(
              `Items not found for product ${item.product}, color ${item.color}${
                !isWholesale && item.size ? `, size ${item.size}` : ""
              }`
            );
          }

          // Create lead items for each matching product item
          const leadItemPromises = matchingItems.map(
            (productItem: ProductItemEntity) =>
              this.leadApplicationService.addLeadItem(
                leadId,
                productItem.id,
                item.qty
              )
          );

          return Promise.all(leadItemPromises);
        })
      );

      // Flatten the array of arrays
      const flattenedItems = leadItems.flat();
      logger.info(
        `Created ${flattenedItems.length} lead items for lead ${leadId}`
      );
    } catch {
      logger.error(
        `Failed to create lead items for lead ${leadId}`,
        error instanceof Error ? error : undefined
      );
      throw error;
    }
  }

  /**
   * Create commissions for the lead
   */
  private async createCommissions(
    leadId: number,
    partnerId: number,
    items: LeadFormValues["items"],
    isWholesale: boolean = false
  ): Promise<void> {
    try {
      // Get commission rates for all products
      const productIds = items.map((item) => parseInt(item.product));
      const productCommissions =
        await this.productApplicationService.getProductCommissions(productIds);

      // Group items by product and sum quantities
      const groupedItems = this.groupItemsByProduct(items);

      // Calculate item sizes count for wholesale calculations
      const itemSizesCount = await this.calculateItemSizesCount(items);

      // Create commissions for each grouped item
      const commissionPromises = groupedItems.map(async (item) => {
        const sizesCount =
          itemSizesCount.find((i) => i.productId === item.product)
            ?.sizesCount || 1;
        const qty = isWholesale ? item.qty * sizesCount : item.qty;

        const productCommission = productCommissions.find(
          (commission: ProductCommissionInfo) =>
            commission.productId === item.product
        );

        if (!productCommission) {
          throw new Error(
            `Commission information not found for product ${item.product}`
          );
        }

        const amount = isWholesale
          ? productCommission.wholesaleCommission || 0
          : productCommission.retailCommission || 0;

        const commissionRequest: CreateCommissionRequest = {
          affiliate_id: partnerId,
          lead_id: leadId,
          product_id: item.product,
          qty: qty,
          price: item.price,
          amount: amount,
        };

        return payoutsApplicationService.createCommission(commissionRequest);
      });

      const createdCommissions = await Promise.all(commissionPromises);
      logger.info(
        `Created ${createdCommissions.length} commissions for lead ${leadId}`
      );
    } catch {
      logger.error(
        `Failed to create commissions for lead ${leadId}`,
        error instanceof Error ? error : undefined
      );
      throw error;
    }
  }

  /**
   * Group items by product and sum quantities
   */
  private groupItemsByProduct(items: LeadFormValues["items"]): Array<{
    product: number;
    qty: number;
    price: number;
  }> {
    const grouped = items.reduce<
      Array<{
        product: number;
        qty: number;
        price: number;
      }>
    >((acc, item) => {
      const productId = parseInt(item.product);
      const existingItem = acc.find((i) => i.product === productId);

      if (existingItem) {
        existingItem.qty += item.qty;
      } else {
        acc.push({
          product: productId,
          qty: item.qty,
          price: item.price,
        });
      }

      return acc;
    }, []);

    return grouped;
  }

  /**
   * Calculate item sizes count for wholesale calculations
   */
  private async calculateItemSizesCount(
    items: LeadFormValues["items"]
  ): Promise<Array<{ productId: number; sizesCount: number }>> {
    const results = await Promise.all(
      items.map(async (item) => {
        try {
          const productItems =
            await this.productApplicationService.getProductItems(
              parseInt(item.product)
            );
          const matchingItems = productItems.filter(
            (productItem: ProductItemEntity) => productItem.color === item.color
          );
          return {
            productId: parseInt(item.product),
            sizesCount: matchingItems.length || 0,
          };
        } catch {
          logger.error(
            `Failed to calculate sizes count for product ${item.product}`,
            error instanceof Error ? error : undefined
          );
          return { productId: parseInt(item.product), sizesCount: 0 };
        }
      })
    );

    return results;
  }
}

// Export singleton instance
export const workflowService = new WorkflowService();

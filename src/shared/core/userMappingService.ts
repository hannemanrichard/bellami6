import { supabase } from "@/infrastructure/supabase/client";
import { errorHandlers } from "@/shared/utils/errorHandler";

export class UserMappingService {
  /**
   * Get customer ID from email
   */
  static async getCustomerId(email: string): Promise<number> {
    try {
      const { data, error } = await supabase
        .from("customers")
        .select("id")
        .eq("email", email)
        .single();

      if (error) {
        throw errorHandlers.common.createError(
          "NOT_FOUND",
          "Customer not found for this email"
        );
      }

      return data.id;
    } catch {
      throw errorHandlers.common.createError(
        "FETCH_ERROR",
        "Failed to get customer ID",
        error
      );
    }
  }

  /**
   * Create customer
   */
  static async createCustomer(customerData: {
    email: string;
    fullname?: string;
    phone?: string;
    birthday?: string;
  }): Promise<number> {
    try {
      const { data, error } = await supabase
        .from("customers")
        .insert({
          email: customerData.email,
          fullname: customerData.fullname,
          phone: customerData.phone,
          birthday: customerData.birthday,
        })
        .select("id")
        .single();

      if (error) {
        throw errorHandlers.common.createError(
          "CREATE_ERROR",
          "Failed to create customer",
          error
        );
      }

      return data.id;
    } catch {
      throw errorHandlers.common.createError(
        "CREATE_ERROR",
        "Failed to create customer",
        error
      );
    }
  }

  /**
   * Get or create customer ID for email
   */
  static async getOrCreateCustomerId(customerData: {
    email: string;
    fullname?: string;
    phone?: string;
    birthday?: string;
  }): Promise<number> {
    try {
      return await this.getCustomerId(customerData.email);
    } catch {
      // If customer not found, create new customer
      return await this.createCustomer(customerData);
    }
  }

  /**
   * Update customer information
   */
  static async updateCustomer(
    customerId: number,
    updateData: {
      email?: string;
      fullname?: string;
      phone?: string;
      birthday?: string;
    }
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from("customers")
        .update({
          ...updateData,
          updated_at: new Date().toISOString(),
        })
        .eq("id", customerId);

      if (error) {
        throw errorHandlers.common.createError(
          "UPDATE_ERROR",
          "Failed to update customer",
          error
        );
      }
    } catch {
      throw errorHandlers.common.createError(
        "UPDATE_ERROR",
        "Failed to update customer",
        error
      );
    }
  }
}

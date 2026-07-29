import type { LeadFormValues } from "./workflowService";
import { workflowService } from "./workflowService";

/**
 * Example usage of the WorkflowService
 * This demonstrates how to use the workflow service to create a lead
 * with the same functionality as the examples/service.ts createLead method
 */

export const exampleUsage = async () => {
  try {
    // Example lead form data (similar to the original createLead method)
    const leadFormData: LeadFormValues = {
      firstname: "John",
      lastname: "Doe",
      phone: "+1234567890",
      wilaya: "Algiers",
      commune: "Hydra",
      stopdesk: true,
      agency: "Main Branch",
      notes: "Customer interested in premium products",
      wholesale: false,
      items: [
        {
          product: "1", // Product ID
          color: "Red",
          size: "M",
          qty: 2,
          price: 50.0,
        },
        {
          product: "2", // Another product ID
          color: "Blue",
          size: "L",
          qty: 1,
          price: 75.0,
        },
      ],
    };

    const partnerId = 123; // Partner ID

    // Create the lead using the workflow service
    const result = await workflowService.createLead(leadFormData, partnerId);

    if (result.error) {
      console.error("Failed to create lead:", result.error.message);
      return;
    }

    console.log("Lead created successfully:", result.data);
  } catch (error) {
    console.error("Unexpected error:", error);
  }
};

/**
 * Example for wholesale lead creation
 */
export const wholesaleExample = async () => {
  try {
    const wholesaleLeadData: LeadFormValues = {
      firstname: "Jane",
      lastname: "Smith",
      phone: "+0987654321",
      wilaya: "Oran",
      commune: "Sidi Maarouf",
      notes: "Bulk order for retail store",
      wholesale: true, // This is a wholesale order
      items: [
        {
          product: "1",
          color: "Red",
          qty: 5, // This will be multiplied by the number of sizes available
          price: 45.0, // Wholesale price
        },
      ],
    };

    const partnerId = 456;

    const result = await workflowService.createLead(
      wholesaleLeadData,
      partnerId
    );

    if (result.error) {
      console.error("Failed to create wholesale lead:", result.error.message);
      return;
    }

    console.log("Wholesale lead created successfully:", result.data);
  } catch (error) {
    console.error("Unexpected error in wholesale example:", error);
  }
};

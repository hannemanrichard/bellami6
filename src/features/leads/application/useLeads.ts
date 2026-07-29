import {
  useStandardMutation,
  useStandardQuery,
} from "@/shared/hooks/useReactQuery";
import type { LeadFilters, UpdateLeadItemInput } from "../domain";
import type {
  CreateLeadPayload,
  UpdateLeadPayload,
} from "./services/leadApplicationService";
import { leadApplicationService } from "./services/leadApplicationService";

const leadsKey = ["leads"];
const leadDetailKey = (leadId: number) => [...leadsKey, leadId.toString()];
const leadsStatusKey = (status: string) => [...leadsKey, "status", status];
const leadsSearchKey = (term: string) => [...leadsKey, "search", term];
const leadItemsKey = (leadId: number) => [...leadsKey, leadId.toString(), "items"];
const leadSummaryKey = [...leadsKey, "summary"];

export const useLeads = (filters?: LeadFilters) => {
  const { status, search } = filters ?? {};
  const trimmedSearch = search?.trim() ?? "";

  const key =
    trimmedSearch.length > 0
      ? leadsSearchKey(trimmedSearch)
      : status
      ? leadsStatusKey(status)
      : leadsKey;

  return useStandardQuery(key, () => leadApplicationService.getLeads(filters), {
    enabled: !trimmedSearch || trimmedSearch.length > 1,
    staleTime: 60 * 1000,
  });
};

export const useLead = (leadId: number) => {
  return useStandardQuery(
    leadDetailKey(leadId),
    () => leadApplicationService.getLeadDetail(leadId),
    {
      enabled: leadId > 0,
      staleTime: 60 * 1000,
    }
  );
};

export const useLeadItems = (leadId: number) => {
  return useStandardQuery(
    leadItemsKey(leadId),
    () => leadApplicationService.getLeadItems(leadId),
    {
      enabled: leadId > 0,
      staleTime: 60 * 1000,
    }
  );
};

export const useLeadSummary = () => {
  return useStandardQuery(leadSummaryKey, () => leadApplicationService.getLeadSummary(), {
    staleTime: 5 * 60 * 1000,
  });
};

export const useCreateLead = () => {
  return useStandardMutation(
    (payload: CreateLeadPayload) => leadApplicationService.createLead(payload),
    {
      invalidateQueries: [leadsKey, leadSummaryKey],
      successMessage: "Lead created successfully",
      errorMessage: "Failed to create lead",
    }
  );
};

export const useUpdateLead = () => {
  return useStandardMutation(
    ({
      leadId,
      payload,
    }: {
      leadId: number;
      payload: UpdateLeadPayload;
    }) => leadApplicationService.updateLead(leadId, payload),
    {
      invalidateQueries: [leadsKey],
      successMessage: "Lead updated successfully",
      errorMessage: "Failed to update lead",
    }
  );
};

export const useReplaceLeadItems = () => {
  return useStandardMutation(
    ({
      leadId,
      items,
    }: {
      leadId: number;
      items: UpdateLeadItemInput[];
    }) => leadApplicationService.replaceLeadItems(leadId, items),
    {
      invalidateQueries: [leadsKey],
      successMessage: "Lead items updated",
      errorMessage: "Failed to update lead items",
    }
  );
};

export const useDeleteLead = () => {
  return useStandardMutation(
    (leadId: number) => leadApplicationService.deleteLead(leadId),
    {
      invalidateQueries: [leadsKey, leadSummaryKey],
      successMessage: "Lead deleted",
      errorMessage: "Failed to delete lead",
    }
  );
};


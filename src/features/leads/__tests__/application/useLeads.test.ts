import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { leadApplicationService } from "../../application/services/leadApplicationService";
import {
  useCreateLead,
  useDeleteLead,
  useLead,
  useLeadItems,
  useLeadSummary,
  useLeads,
  useReplaceLeadItems,
  useUpdateLead,
} from "../../application/useLeads";

jest.mock("../../application/services/leadApplicationService");
jest.mock("@/shared/hooks/use-toast", () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

const mockLeadApplicationService = leadApplicationService as jest.Mocked<
  typeof leadApplicationService
>;

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
};

describe("Lead hooks", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("fetches leads", async () => {
    const leads = [{ id: 1 }];
    mockLeadApplicationService.getLeads.mockResolvedValue(leads as any);

    const { result } = renderHook(() => useLeads(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(leads);
  });

  it("fetches single lead", async () => {
    const leadDetail = { lead: { id: 1 }, items: [] };
    mockLeadApplicationService.getLeadDetail.mockResolvedValue(leadDetail as any);

    const { result } = renderHook(() => useLead(1), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(leadDetail);
  });

  it("fetches lead items", async () => {
    const items = [{ lead_id: 1, item_id: 2, qty: 3 }];
    mockLeadApplicationService.getLeadItems.mockResolvedValue(items as any);

    const { result } = renderHook(() => useLeadItems(1), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(items);
  });

  it("fetches lead summary", async () => {
    const summary = {
      total_leads: 5,
      total_pending: 3,
      total_confirmed: 1,
      total_wholesale: 1,
    };
    mockLeadApplicationService.getLeadSummary.mockResolvedValue(summary);

    const { result } = renderHook(() => useLeadSummary(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(summary);
  });

  it("creates lead via mutation", async () => {
    mockLeadApplicationService.createLead.mockResolvedValue({
      lead: { id: 1 },
      items: [],
    } as any);

    const { result } = renderHook(() => useCreateLead(), { wrapper: createWrapper() });

    await result.current.mutateAsync({
      lead: {
        first_name: "Jane",
        last_name: "Doe",
        phone: "123",
      } as any,
    });

    expect(mockLeadApplicationService.createLead).toHaveBeenCalled();
  });

  it("updates lead", async () => {
    mockLeadApplicationService.updateLead.mockResolvedValue({
      lead: { id: 1 },
      items: [],
    } as any);

    const { result } = renderHook(() => useUpdateLead(), { wrapper: createWrapper() });

    await result.current.mutateAsync({
      leadId: 1,
      payload: {
        lead: { status: "qualified" },
      },
    });

    expect(mockLeadApplicationService.updateLead).toHaveBeenCalledWith(1, {
      lead: { status: "qualified" },
    });
  });

  it("replaces lead items", async () => {
    mockLeadApplicationService.replaceLeadItems.mockResolvedValue([] as any);

    const { result } = renderHook(() => useReplaceLeadItems(), {
      wrapper: createWrapper(),
    });

    await result.current.mutateAsync({
      leadId: 1,
      items: [{ item_id: 2, qty: 4 }],
    });

    expect(mockLeadApplicationService.replaceLeadItems).toHaveBeenCalledWith(1, [
      { item_id: 2, qty: 4 },
    ]);
  });

  it("deletes lead", async () => {
    mockLeadApplicationService.deleteLead.mockResolvedValue();

    const { result } = renderHook(() => useDeleteLead(), { wrapper: createWrapper() });

    await result.current.mutateAsync(1);

    expect(mockLeadApplicationService.deleteLead).toHaveBeenCalledWith(1);
  });
});


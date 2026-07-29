import React from "react";
import { Metadata } from "next";
import {
  SidebarInset,
  SidebarProvider,
} from "@/shared/components/ui/sidebar";
import { AffiliateSidebar } from "@/shared/components";
import { DashboardHeader } from "@/shared/components/layout/dashboard-header";

export const metadata: Metadata = {
  title: "Dashboard | Referio",
  description: "Affiliate marketing platform dashboard",
};

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-gray-50 dark:bg-gray-900">
        <AffiliateSidebar />{" "}
        <div className="flex w-full flex-1 flex-col">
          <SidebarInset>
            <DashboardHeader />
            {/* <TopNav /> */}
            <main className="flex-1 overflow-y-auto px-1 sm:px-4 pb-4 pt-2 md:px-6 md:pb-6 md:pt-3 lg:px-8 lg:pb-8 lg:pt-4">
              {children}
            </main>
          </SidebarInset>
        </div>
      </div>
    </SidebarProvider>
  );
}

import { Suspense } from "react";
import { LabTabList } from "@/components/lab/lab-tab-list";
import { ActiveLabTabs } from "@/components/lab/lab-tabs";

export default function LabLayout({ children }: LayoutProps<"/lab">) {
  return (
    <>
      <Suspense fallback={<LabTabList />}>
        <ActiveLabTabs />
      </Suspense>
      {children}
    </>
  );
}

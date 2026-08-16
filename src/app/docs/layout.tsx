import { ReactNode } from "react";
import { Sidebar } from "@/components/Sidebar";
import { getManifest } from "@/lib/manifest";

export default function DocsLayout({ children }: { children: ReactNode }) {
  const manifest = getManifest();
  return (
    <div className="flex w-full">
      <Sidebar manifest={manifest} />
      <div className="flex-1 w-full lg:ml-[var(--sidebar-width)] transition-all overflow-x-hidden">
        {children}
      </div>
    </div>
  );
}

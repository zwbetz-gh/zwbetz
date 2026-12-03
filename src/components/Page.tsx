import type { ReactNode } from "react";

export default function Page({ children }: { children: ReactNode }) {
  return (
    <main className="w-full px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
      {children}
    </main>
  );
}

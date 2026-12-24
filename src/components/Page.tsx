import type { ReactNode } from "react";

export default function Page({
  children,
}: {
  children: ReactNode;
}): React.JSX.Element {
  return (
    <main className="w-full px-4 pt-6 pb-8 sm:px-6 sm:pt-8 sm:pb-10 lg:px-8">
      {children}
    </main>
  );
}

import { DeckShellLayout } from "@/components/deck-shell-layout";

export default function DeckRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DeckShellLayout>{children}</DeckShellLayout>;
}
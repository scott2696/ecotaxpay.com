// The property the host is looking at (or all of them), shared by Home, Payments and Upcoming guests.
import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { useSession } from "./session";

const Ctx = createContext<{ id: string; name?: string; choose: (id: string) => void } | null>(null);
export function PlaceProvider({ children }: { children: ReactNode }) {
  const { me } = useSession();
  const [chosen, choose] = useState("");
  const found = me?.properties.find((p) => p.id === chosen); // forgotten if it was deleted, or after logging out
  const value = useMemo(() => ({ id: found?.id ?? "", name: found?.name, choose }), [found?.id, found?.name]);
  return <Ctx value={value}>{children}</Ctx>;
}
export const usePlace = () => use(Ctx)!;

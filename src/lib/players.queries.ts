import { queryOptions } from "@tanstack/react-query";

import { getPlayerProfileFn, listPlayersFn } from "./players.functions";

export const playersQueryOptions = () =>
  queryOptions({
    queryKey: ["players"] as const,
    queryFn: () => listPlayersFn(),
    staleTime: 15_000,
  });

export const playerProfileQueryOptions = (playerId: string) =>
  queryOptions({
    queryKey: ["player", playerId] as const,
    queryFn: () => getPlayerProfileFn({ data: { playerId } }),
    staleTime: 15_000,
  });
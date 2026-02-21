import { useQuery } from "@tanstack/react-query";
import { useAppContext } from "../useAppContext.ts";
import { getIssue } from "../../api/issues.ts";

export function useIssue(idOrKey: string) {
  const { client } = useAppContext();

  return useQuery({
    queryKey: ["issue", idOrKey] as const,
    queryFn: () => getIssue(client, idOrKey),
    enabled: !!idOrKey,
  });
}

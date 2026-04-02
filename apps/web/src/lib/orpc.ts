import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import type { RouterClient } from "@orpc/server";
import type { router } from "../server/rpc/router";

export type AppClient = RouterClient<typeof router>;

let _client: AppClient | undefined;

// Lazily created — only runs in the browser, never during SSR module evaluation.
// queryFn / mutationFn in hooks only execute client-side, so this is always
// called after hydration.
export function getOrpcClient(): AppClient {
	_client ??= createORPCClient(
		new RPCLink({ url: `${window.location.origin}/api/rpc` }),
	) as unknown as AppClient;
	return _client;
}

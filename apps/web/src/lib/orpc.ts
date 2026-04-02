import { createORPCClient } from "@orpc/client";
import { RPCLink } from "@orpc/client/fetch";
import { createRouterClient } from "@orpc/server";
import { QueryClient } from "@tanstack/react-query";
import { router } from "../server/rpc/router";
import { createContext } from "../server/rpc/context";
import type { RouterClient } from "@orpc/server";

type AppClient = RouterClient<typeof router>;

function createClient(): AppClient {
	if (typeof window === "undefined") {
		return createRouterClient(router, {
			context: createContext(),
		}) as AppClient;
	}

	const link = new RPCLink({ url: `${window.location.origin}/api/rpc` });
	return createORPCClient<typeof router>(link) as unknown as AppClient;
}

export const orpc = createClient();

export function makeQueryClient(): QueryClient {
	return new QueryClient({
		defaultOptions: {
			queries: {
				staleTime: 60 * 1000,
			},
		},
	});
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient(): QueryClient {
	if (typeof window === "undefined") {
		return makeQueryClient();
	}

	browserQueryClient ??= makeQueryClient();
	return browserQueryClient;
}

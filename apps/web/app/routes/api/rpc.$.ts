import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { createFileRoute } from "@tanstack/react-router";

import { createContext } from "../../../src/server/rpc/context";
import { router } from "../../../src/server/rpc/router";

const handler = new RPCHandler(router, {
  interceptors: [
    onError((error) => {
      console.error(error);
    }),
  ],
});

export const Route = createFileRoute("/api/rpc/$")({
  server: {
    handlers: {
      ANY: async ({ request }: { request: Request }) => {
        const { response } = await handler.handle(request, {
          prefix: "/api/rpc",
          context: createContext(),
        });
        return response ?? new Response("Not Found", { status: 404 });
      },
    },
  },
});

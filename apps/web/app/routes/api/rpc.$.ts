import { onError } from "@orpc/server";
import { RPCHandler } from "@orpc/server/fetch";
import { createFileRoute } from "@tanstack/react-router";

import { createContext } from "../../../src/server/rpc/context";
import { router } from "../../../src/server/rpc/router";

const orpc = new RPCHandler(router, {
  interceptors: [
    onError((err) => {
      console.error(err);
    }),
  ],
});

export const Route = createFileRoute("/api/rpc/$")({
  server: {
    handlers: {
      ANY: async ({ request }: { request: Request }) => {
        const { response } = await orpc.handle(request, {
          prefix: "/api/rpc",
          context: createContext(),
        });
        return response ?? new Response("Not Found", { status: 404 });
      },
    },
  },
});

import { LoaderCircleIcon } from "lucide-react";
import React from "react";

import { Center } from "@chores/ui";

export function LoadingState({ children }: { children: React.ReactNode }) {
  return (
    <Center>
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
        <LoaderCircleIcon className="animate-spin" />
      </div>
      <p className="text-sm font-semibold text-gray-800">{children}</p>
    </Center>
  );
}

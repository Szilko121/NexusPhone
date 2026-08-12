/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { PhoneAppContainer } from "@/components/phone/PhoneAppContainer";
import { PhoneProvider } from "@/phone/store";
import { TooltipProvider } from "@/components/ui/tooltip";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <PhoneProvider>
          <PhoneAppContainer />
          <Toaster />
        </PhoneProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}



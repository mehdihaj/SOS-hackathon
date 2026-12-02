import { createServerFn } from "@tanstack/react-start";

import { demoTrace } from "../allocation/demo";
import type { DonationTrace } from "../allocation/types";

// THE swap point for "where did my dinar go".
// Today: returns the DEMO provider (invented batch, shares and unit costs).
// Later: query the SOS database here (server-side, secrets stay on the
// server) and return the same DonationTrace shape with `source: "sos"`.
export const getDonationTrace = createServerFn({ method: "GET" }).handler(
  async (): Promise<DonationTrace> => demoTrace(new Date()),
);

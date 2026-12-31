import { z } from "zod";
import { ApiError } from "../base-api.service";
import {
  endpointOf,
  issueSummary,
  shouldReportApiFailure,
} from "../report-api-failure";

describe("shouldReportApiFailure (MON-3: bugs and outages only)", () => {
  it.each([
    [500, "INTERNAL_ERROR"],
    [503, "SERVICE_BUSY"],
    [200, "INVALID_RESPONSE"],
  ])("reports %i %s", (status, code) => {
    expect(shouldReportApiFailure(new ApiError(status, code, "x"))).toBe(true);
  });

  it.each([
    [400, "VALIDATION_ERROR"],
    [401, "UNAUTHENTICATED"],
    [403, "FORBIDDEN"],
    [404, "NOT_FOUND"],
    [409, "EVENT_FULL"],
    [429, "RATE_LIMITED"],
    [0, "NETWORK_ERROR"],
  ])(
    "does not report %i %s: the user is told, nothing is broken",
    (status, code) => {
      expect(shouldReportApiFailure(new ApiError(status, code, "x"))).toBe(
        false,
      );
    },
  );
});

describe("endpointOf", () => {
  it("is the method and the path, without the query string", () => {
    expect(endpointOf("get", "/events?search=ankit&page=2")).toBe(
      "GET /events",
    );
    expect(endpointOf(undefined, "/auth/me")).toBe("GET /auth/me");
  });
});

describe("issueSummary", () => {
  it("names where the response was wrong, never the values", () => {
    const parsed = z
      .object({ data: z.array(z.object({ email: z.email() })) })
      .safeParse({ data: [{ email: "not-an-email ankit" }] });
    if (parsed.success) throw new Error("expected a failure");

    const summary = issueSummary(parsed.error.issues);

    expect(summary).toEqual(["data.0.email: invalid_format"]);
    expect(JSON.stringify(summary)).not.toContain("ankit");
  });
});

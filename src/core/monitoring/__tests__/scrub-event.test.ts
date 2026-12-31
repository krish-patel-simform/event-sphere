import type { ErrorEvent } from "@sentry/nextjs";
import { scrubEvent } from "../scrub-event";

/** An event as Sentry builds it (only the fields the scrubber looks at). */
function event(overrides: Partial<ErrorEvent> = {}): ErrorEvent {
  return { type: undefined, ...overrides } as ErrorEvent;
}

describe("scrubEvent (beforeSend: nothing personal leaves for Sentry)", () => {
  it("replaces every message of a failed query's chain, keeping the types", () => {
    const scrubbed = scrubEvent(
      event({
        exception: {
          values: [
            {
              type: "error",
              value: 'invalid input syntax for type uuid: "ankit@speaker.test"',
            },
            {
              type: "DrizzleQueryError",
              value:
                'Failed query: select * from "users" where "email" = $1 params: ankit@speaker.test',
            },
          ],
        },
      }),
    );

    expect(scrubbed.exception?.values).toEqual([
      { type: "error", value: "Database query failed" },
      { type: "DrizzleQueryError", value: "Database query failed" },
    ]);
  });

  it("masks emails in an ordinary error, the message and the breadcrumbs", () => {
    const scrubbed = scrubEvent(
      event({
        exception: {
          values: [
            { type: "Error", value: "No account for ankit@speaker.test" },
          ],
        },
        message: "Mail to RAVI.K@Example.org bounced",
        breadcrumbs: [
          { message: "invite sent to x@y.co" },
          { category: "nav" },
        ],
      }),
    );

    expect(scrubbed.exception?.values?.[0].value).toBe(
      "No account for [email]",
    );
    expect(scrubbed.message).toBe("Mail to [email] bounced");
    expect(scrubbed.breadcrumbs?.[0].message).toBe("invite sent to [email]");
    expect(scrubbed.breadcrumbs?.[1]).toEqual({ category: "nav" });
  });

  it("removes cookies, the body, the query string and auth headers from the request", () => {
    const scrubbed = scrubEvent(
      event({
        request: {
          url: "https://app.test/api/auth/login",
          method: "POST",
          cookies: { es_access: "token" },
          data: { email: "a@b.co", password: "hunter2" },
          query_string: "search=ankit",
          headers: {
            cookie: "es_access=token",
            authorization: "Bearer token",
            "user-agent": "Chrome",
          },
        },
      }),
    );

    expect(scrubbed.request).toEqual({
      url: "https://app.test/api/auth/login",
      method: "POST",
      headers: { "user-agent": "Chrome" },
    });
  });

  it("keeps only the user's id", () => {
    const scrubbed = scrubEvent(
      event({
        user: {
          id: "u-1",
          email: "a@b.co",
          ip_address: "1.2.3.4",
          username: "Ankit",
        },
      }),
    );

    expect(scrubbed.user).toEqual({ id: "u-1" });
  });

  it("leaves an event with nothing personal as it was", () => {
    const original = event({
      exception: {
        values: [{ type: "TypeError", value: "x is not a function" }],
      },
    });

    expect(scrubEvent(structuredClone(original))).toEqual(original);
  });
});

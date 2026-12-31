import { DrizzleQueryError } from "drizzle-orm";
import { captureError } from "../../monitoring/capture";
import { reportFailure } from "../report-failure";

jest.mock("../../monitoring/capture", () => ({ captureError: jest.fn() }));
const mockCaptureError = jest.mocked(captureError);

describe("reportFailure", () => {
  let consoleError: jest.SpyInstance;

  beforeEach(() => {
    consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
    mockCaptureError.mockClear();
  });

  afterEach(() => {
    consoleError.mockRestore();
  });

  it("reports the label together with the safe description of the error", () => {
    reportFailure("[earnings] Stripe ledger failed:", new Error("boom"));

    expect(consoleError).toHaveBeenCalledTimes(1);
    const [label, description] = consoleError.mock.calls[0];
    expect(label).toBe("[earnings] Stripe ledger failed:");
    expect(description).toMatchObject({ name: "Error", message: "boom" });
  });

  it("never reports the raw error or the values of a failed query", () => {
    const email = "ankit@speaker.test";
    const error = new DrizzleQueryError(
      'insert into "users" ("email") values ($1)',
      [email],
      new Error("duplicate key"),
    );

    reportFailure("[x] failed:", error);

    const reported = JSON.stringify(consoleError.mock.calls[0]);
    expect(reported).not.toContain(email);
    expect(reported).not.toContain("insert into");
    expect(consoleError.mock.calls[0]).not.toContain(error);
  });

  it("sends the failure to Sentry as a warning, tagged with where it happened (MON-3)", () => {
    const error = new Error("Stripe is down");

    reportFailure("[earnings] Stripe ledger failed:", error);

    expect(mockCaptureError).toHaveBeenCalledTimes(1);
    expect(mockCaptureError).toHaveBeenCalledWith(error, {
      level: "warning",
      tags: { where: "[earnings] Stripe ledger failed:" },
      contexts: undefined,
    });
  });

  it("adds a failed query's code, table and constraint (never its values) for Sentry", () => {
    const error = new DrizzleQueryError(
      'insert into "users" ("email") values ($1)',
      ["ankit@speaker.test"],
      Object.assign(new Error("duplicate key"), {
        code: "23505",
        table: "users",
        constraint: "users_email_unique",
      }),
    );

    reportFailure("[x] failed:", error);

    const [, options] = mockCaptureError.mock.calls[0];
    expect(options?.contexts).toEqual({
      database: {
        code: "23505",
        table: "users",
        constraint: "users_email_unique",
      },
    });
    expect(JSON.stringify(options)).not.toContain("ankit@speaker.test");
  });

  it("says only that a non-Error value was thrown, without copying it", () => {
    reportFailure("[x] failed:", { token: "secret-value" });

    expect(JSON.stringify(consoleError.mock.calls[0])).not.toContain(
      "secret-value",
    );
  });
});

import * as Sentry from "@sentry/nextjs";
import { captureError, setMonitoringUser } from "../capture";

jest.mock("@sentry/nextjs", () => ({
  captureException: jest.fn(),
  setUser: jest.fn(),
}));

const captureException = jest.mocked(Sentry.captureException);
const setUser = jest.mocked(Sentry.setUser);

beforeEach(() => jest.clearAllMocks());

describe("captureError", () => {
  it("sends the error itself as an error, with the tags and contexts given", () => {
    const error = new Error("boom");

    captureError(error, {
      tags: { requestId: "r-1" },
      contexts: { database: { code: "23505" } },
    });

    expect(captureException).toHaveBeenCalledWith(error, {
      level: "error",
      tags: { requestId: "r-1" },
      contexts: { database: { code: "23505" } },
    });
  });

  it("sends a handled failure as a warning when asked", () => {
    captureError(new Error("Stripe down"), { level: "warning" });

    expect(captureException.mock.calls[0][1]).toMatchObject({
      level: "warning",
    });
  });

  it("never sends a thrown string or object: only that one was thrown", () => {
    captureError("token=secret-value");
    captureError({ email: "a@b.co" });

    for (const [sent] of captureException.mock.calls) {
      expect(sent).toBeInstanceOf(Error);
      expect((sent as Error).message).toBe(
        "A value that is not an Error was thrown",
      );
    }
    expect(JSON.stringify(captureException.mock.calls)).not.toMatch(
      /secret-value|a@b\.co/,
    );
  });
});

describe("setMonitoringUser", () => {
  it("sets the user's id only, and clears it for nobody", () => {
    setMonitoringUser("u-1");
    setMonitoringUser(null);

    expect(setUser.mock.calls).toEqual([[{ id: "u-1" }], [null]]);
  });
});

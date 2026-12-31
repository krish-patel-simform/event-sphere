import { logger } from "../logger";

// NODE_ENV and LOG_LEVEL are read on every call, so each test sets its own.
const env = process.env as Record<string, string | undefined>;
const originalNodeEnv = env.NODE_ENV;

let log: jest.SpyInstance;
let error: jest.SpyInstance;

beforeEach(() => {
  log = jest.spyOn(console, "log").mockImplementation(() => {});
  error = jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  env.NODE_ENV = originalNodeEnv;
  delete env.LOG_LEVEL;
  jest.restoreAllMocks();
});

describe("logger (BE-8)", () => {
  it("writes one JSON line per entry in production, with the fields at the top level", () => {
    env.NODE_ENV = "production";

    logger.error("request failed", { requestId: "r-1", status: 500 });

    expect(error).toHaveBeenCalledTimes(1);
    const line = JSON.parse(error.mock.calls[0][0] as string);
    expect(line).toMatchObject({
      level: "error",
      msg: "request failed",
      requestId: "r-1",
      status: 500,
    });
    expect(typeof line.time).toBe("string");
  });

  it("stays readable (message, fields) outside production", () => {
    env.NODE_ENV = "development";

    logger.info("request", { requestId: "r-1" });

    expect(log).toHaveBeenCalledWith("request", { requestId: "r-1" });
  });

  it("blanks keys that usually hold secrets or personal data, whatever their case", () => {
    env.NODE_ENV = "production";

    logger.error("x", {
      password: "hunter2",
      Email: "a@b.co",
      refreshToken: "t",
      route: "/api/auth/login",
    });

    const line = JSON.parse(error.mock.calls[0][0] as string);
    expect(line).toMatchObject({
      password: "[redacted]",
      Email: "[redacted]",
      refreshToken: "[redacted]",
      route: "/api/auth/login",
    });
    expect(error.mock.calls[0][0]).not.toMatch(/hunter2|a@b\.co/);
  });

  it("drops info lines in tests unless LOG_LEVEL asks for them", () => {
    env.NODE_ENV = "test";
    logger.info("request");
    expect(log).not.toHaveBeenCalled();

    env.LOG_LEVEL = "info";
    logger.info("request");
    expect(log).toHaveBeenCalledTimes(1);
  });

  it("always writes errors", () => {
    env.NODE_ENV = "test";

    logger.error("boom");

    expect(error).toHaveBeenCalledTimes(1);
  });
});

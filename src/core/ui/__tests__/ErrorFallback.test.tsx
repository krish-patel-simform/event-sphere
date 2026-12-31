/** @jest-environment jsdom */
import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { captureError } from "../../monitoring/capture";
import { ErrorFallback } from "../ErrorFallback";

jest.mock("../../monitoring/capture", () => ({ captureError: jest.fn() }));
const mockCaptureError = jest.mocked(captureError);

beforeEach(() => mockCaptureError.mockClear());

describe("ErrorFallback (the error pages, MON-1)", () => {
  it("reports an error thrown in the browser once, tagged with the page that caught it", () => {
    const error = new Error("Cannot read properties of undefined");

    const { rerender } = render(
      <ErrorFallback error={error} retry={jest.fn()} boundary="app-shell" />,
    );
    rerender(
      <ErrorFallback error={error} retry={jest.fn()} boundary="app-shell" />,
    );

    expect(mockCaptureError).toHaveBeenCalledTimes(1);
    expect(mockCaptureError).toHaveBeenCalledWith(error, {
      tags: { boundary: "app-shell" },
    });
  });

  it("does not report a server error again (it has a digest), and shows the digest as a reference", () => {
    const serverError = Object.assign(new Error("An error occurred"), {
      digest: "4182035562",
    });

    render(
      <ErrorFallback error={serverError} retry={jest.fn()} boundary="app" />,
    );

    expect(mockCaptureError).not.toHaveBeenCalled();
    expect(screen.getByText("4182035562")).toBeInTheDocument();
  });

  it("reports a thrown value that is not an Error too (captureError makes it safe)", () => {
    render(<ErrorFallback error="oops" retry={jest.fn()} boundary="global" />);

    expect(mockCaptureError).toHaveBeenCalledWith("oops", {
      tags: { boundary: "global" },
    });
  });

  it("offers a way to try again and a way out", async () => {
    const retry = jest.fn();
    render(
      <ErrorFallback error={new Error("x")} retry={retry} boundary="app" />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    expect(screen.getByRole("link", { name: "Browse events" })).toHaveAttribute(
      "href",
      "/events",
    );

    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});

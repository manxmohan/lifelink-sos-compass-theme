import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { ThemeProvider, ThemeToggle } from "./ThemeProvider";

describe("ThemeToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
    document.documentElement.removeAttribute("data-theme");
  });

  it("defaults to light mode and toggles between light and dark themes", () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );

    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(1);

    const toggle = screen.getByTestId("theme-toggle");
    expect(document.documentElement).not.toHaveClass("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(toggle).toHaveAttribute("aria-label", "Switch to dark theme");
    expect(toggle.textContent).toBe("");

    fireEvent.click(toggle);
    expect(document.documentElement).toHaveClass("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(localStorage.getItem("lifelink-theme")).toBe("dark");
    expect(toggle).toHaveAttribute("aria-label", "Switch to light theme");

    fireEvent.click(toggle);
    expect(document.documentElement).not.toHaveClass("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(localStorage.getItem("lifelink-theme")).toBe("light");
    expect(toggle).toHaveAttribute("aria-label", "Switch to dark theme");
  });

  it("restores saved dark theme preference from localStorage", () => {
    localStorage.setItem("lifelink-theme", "dark");
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );

    expect(document.documentElement).toHaveClass("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(screen.getByTestId("theme-toggle")).toHaveAttribute("aria-label", "Switch to light theme");
  });
});

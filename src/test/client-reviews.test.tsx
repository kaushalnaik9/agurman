import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ClientReviews } from "@/components/site/ClientReviews";

afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

describe("client review rotation", () => {
  it("shows reviews one after another and wraps to the first", () => {
    vi.useFakeTimers();
    render(<ClientReviews />);
    expect(screen.getByRole("heading", { name: "Vika Marich" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(4999));
    expect(screen.getByRole("heading", { name: "Vika Marich" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByRole("heading", { name: "Sabrina" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole("heading", { name: "Amber Dawson" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole("heading", { name: "Katerina Kautska" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByRole("heading", { name: "Vika Marich" })).toBeInTheDocument();
  });

  it("pauses on request and when manually choosing a review", () => {
    vi.useFakeTimers();
    render(<ClientReviews />);
    fireEvent.click(screen.getByRole("button", { name: "Pause reviews" }));
    act(() => vi.advanceTimersByTime(12000));
    expect(screen.getByRole("heading", { name: "Vika Marich" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Play reviews" }));
    fireEvent.click(screen.getByRole("button", { name: "Next client review" }));
    act(() => vi.advanceTimersByTime(12000));
    expect(screen.getByRole("heading", { name: "Sabrina" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play reviews" })).toBeInTheDocument();
  });

  it("does not automatically rotate for reduced motion", () => {
    vi.useFakeTimers();
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    vi.spyOn(window, "matchMedia").mockReturnValue({ ...media, matches: true });
    render(<ClientReviews />);
    act(() => vi.advanceTimersByTime(12000));
    expect(screen.getByRole("heading", { name: "Vika Marich" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play reviews" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next client review" }));
    expect(screen.getByRole("heading", { name: "Sabrina" })).toBeInTheDocument();
  });

  it("keeps the neighbouring arc copies out of the accessible review content", () => {
    render(<ClientReviews />);
    expect(screen.getAllByRole("heading")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Show review by Sabrina" }));
    expect(screen.getAllByRole("heading")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Sabrina" })).toBeInTheDocument();
  });
});
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { Home } from "@/components/home";

describe("Home", () => {
  it("renders the welcome heading", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { name: /welcome to tanstack start/i })).toBeInTheDocument();
  });
});

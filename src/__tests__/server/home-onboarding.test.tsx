jest.mock("@clerk/nextjs/server", () => ({ auth: jest.fn(async () => ({ userId: "new-user" })) }));
jest.mock("@clerk/nextjs", () => ({ SignIn: () => null }));
jest.mock("next/navigation", () => ({ redirect: jest.fn((path: string) => { throw new Error(`Redirect: ${path}`); }) }));
jest.mock("~/server/get-user-details", () => ({ getUserDetailsServer: jest.fn() }));
jest.mock("~/server/get-dashboard-summary", () => ({ getDashboardSummary: jest.fn() }));
jest.mock("~/lib/logger", () => ({ logError: jest.fn() }));

import Home from "~/app/page";
import { getUserDetailsServer } from "~/server/get-user-details";
import { getDashboardSummary } from "~/server/get-dashboard-summary";
import { redirect } from "next/navigation";
import { InfoBoxError } from "~/components/InfoBoxError";
import { render, screen, within } from "@testing-library/react";

describe("first-login onboarding", () => {
  beforeEach(() => jest.clearAllMocks());

  it("sends a provisioned user without a company to onboarding before loading an overview", async () => {
    (getUserDetailsServer as jest.Mock).mockResolvedValue({ subject: "new-user", created: true, onboarded: false });
    await expect(Home()).rejects.toThrow("Redirect: /onboarding");
    expect(redirect).toHaveBeenCalledWith("/onboarding");
    expect(getDashboardSummary).not.toHaveBeenCalled();
  });

  it("does not treat a failed account lookup as a completed account", async () => {
    (getUserDetailsServer as jest.Mock).mockResolvedValue(null);
    const result = await Home();
    expect(result.type).toBe(InfoBoxError);
    expect(getDashboardSummary).not.toHaveBeenCalled();
    expect(redirect).not.toHaveBeenCalled();
  });
});

describe("home overview", () => {
  it("merges flag counts and request counts into one row per environment, busiest first", async () => {
    (getUserDetailsServer as jest.Mock).mockResolvedValue({ onboarded: true });
    (getDashboardSummary as jest.Mock).mockResolvedValue({
      recentFlagChanges: [],
      environmentCoverage: [{ environment_id: "e1", name: "dev", project_name: "P", agent_name: "A", totalFlags: 3, enabledFlags: 1 }],
      stats: { request_totals: {}, environment_requests: [
        { environment_id: "e1", environment_name: "dev", total_requests: 5 },
        { environment_id: "e2", environment_name: "prod", project_name: "P", agent_name: "A", total_requests: 1200 },
      ] },
    });
    render(await Home());
    const rows = screen.getAllByRole("row").filter(r => within(r).queryByRole("link"));
    expect(rows.map(r => within(r).getByRole("link").textContent)).toEqual(["prod", "dev"]);
    expect(within(rows[0]!).getAllByRole("cell").map(c => c.textContent)).toEqual(["prodP / A", "-", "-", "1,200"]);
    expect(within(rows[1]!).getAllByRole("cell").map(c => c.textContent)).toEqual(["devP / A", "3", "1", "5"]);
    expect(screen.getByText("No flag changes yet.")).toBeInTheDocument();
  });
});

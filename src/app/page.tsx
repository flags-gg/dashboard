import { SignIn } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { getUserDetailsServer } from "~/server/get-user-details";
import Link from "next/link";
import { Badge } from "~/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "~/components/ui/table";
import { tableFrame } from "~/components/page-intro";
import { logError } from "~/lib/logger";
import { getDashboardSummary } from "~/server/get-dashboard-summary";
import { InfoBoxError } from "~/components/InfoBoxError";

function formatTimestamp(value?: string): string {
  if (!value) {
    return "Unknown";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "Unknown";
  }

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
}

type EnvironmentRow = {
  environment_id: string,
  name: string,
  project_name?: string,
  agent_name?: string,
  totalFlags?: number,
  enabledFlags?: number,
  requests?: number,
};

export default async function Home() {
  const { userId } = await auth();
  if (!userId) {
    return (
      <div className={"flex justify-center"}>
        <SignIn routing="hash" />
      </div>
    );
  }

  const details = await getUserDetailsServer();
  if (!details) {
    return <InfoBoxError name="account" blurb="We could not check your account setup. Please try again." />;
  }
  if (!details.onboarded) {
    redirect("/onboarding");
  }

  try {
    const { recentFlagChanges, environmentCoverage, stats } = await getDashboardSummary();

    // one row per environment: flag counts from coverage, request counts from stats
    const rows = new Map<string, EnvironmentRow>();
    for (const e of environmentCoverage) {
      rows.set(e.environment_id, { ...e });
    }
    for (const r of stats.environment_requests) {
      const row = rows.get(r.environment_id) ?? {
        environment_id: r.environment_id,
        name: r.environment_name || r.environment_id,
        project_name: r.project_name,
        agent_name: r.agent_name,
      };
      row.requests = r.total_requests;
      rows.set(r.environment_id, row);
    }
    const environments = [...rows.values()].sort((a, b) => (b.requests ?? 0) - (a.requests ?? 0) || (b.totalFlags ?? 0) - (a.totalFlags ?? 0));

    return (
      <div className={"space-y-6"}>
        <h1 className={"sr-only"}>Dashboard</h1>

        <section className={"space-y-2"}>
          <h2 className={"text-sm font-medium"}>Recent flag changes</h2>
          <div className={tableFrame}>
            <Table>
              <TableHeader>
                <TableRow className={"hover:bg-transparent"}>
                  <TableHead>Flag</TableHead>
                  <TableHead>Environment</TableHead>
                  <TableHead>State</TableHead>
                  <TableHead className={"text-right"}>Changed</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentFlagChanges.length === 0 && (
                  <TableRow className={"hover:bg-transparent"}>
                    <TableCell colSpan={4} className={"py-10 text-center text-muted-foreground"}>No flag changes yet.</TableCell>
                  </TableRow>
                )}
                {recentFlagChanges.map(({ flag, environment }) => (
                  <TableRow key={`${environment.environment_id}-${flag.details.id}`}>
                    <TableCell className={"font-mono text-sm"}>{flag.details.name}</TableCell>
                    <TableCell>
                      <Link className={"font-medium hover:underline"} href={`/environment/${environment.environment_id}`}>{environment.name}</Link>
                      <p className={"text-xs text-muted-foreground"}>{environment.project_name} / {environment.agent_name}</p>
                    </TableCell>
                    <TableCell>
                      <Badge variant={flag.enabled ? "default" : "secondary"}>{flag.enabled ? "On" : "Off"}</Badge>
                    </TableCell>
                    <TableCell className={"whitespace-nowrap text-right text-muted-foreground"}>{formatTimestamp(flag.details.lastChanged)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>

        <section className={"space-y-2"}>
          <h2 className={"text-sm font-medium"}>Environments</h2>
          <div className={tableFrame}>
            <Table>
              <TableHeader>
                <TableRow className={"hover:bg-transparent"}>
                  <TableHead className={"w-full"}>Environment</TableHead>
                  <TableHead className={"text-right"}>Flags</TableHead>
                  <TableHead className={"text-right"}>On</TableHead>
                  <TableHead className={"text-right"}>Requests</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {environments.length === 0 && (
                  <TableRow className={"hover:bg-transparent"}>
                    <TableCell colSpan={4} className={"py-10 text-center text-muted-foreground"}>No environments yet.</TableCell>
                  </TableRow>
                )}
                {environments.map(e => (
                  <TableRow key={e.environment_id}>
                    <TableCell>
                      <Link className={"font-medium hover:underline"} href={`/environment/${e.environment_id}`}>{e.name}</Link>
                      <p className={"text-xs text-muted-foreground"}>{e.project_name} / {e.agent_name}</p>
                    </TableCell>
                    <TableCell className={"text-right tabular-nums"}>{e.totalFlags ?? "-"}</TableCell>
                    <TableCell className={"text-right tabular-nums"}>{e.enabledFlags ?? "-"}</TableCell>
                    <TableCell className={"text-right tabular-nums"}>{(e.requests ?? 0).toLocaleString("en-GB")}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      </div>
    );
  } catch (error) {
    logError("failed to build dashboard home", error);

    return (
      <div className={"rounded-lg border p-4 text-sm"}>
        <h1 className={"sr-only"}>Dashboard</h1>
        <p>Failed to load dashboard overview.</p>
        <p className="mt-2 text-muted-foreground">If this keeps happening, <Link href="/support" className="text-foreground underline underline-offset-4">contact support</Link> and we&apos;ll help you get back in.</p>
      </div>
    );
  }
}

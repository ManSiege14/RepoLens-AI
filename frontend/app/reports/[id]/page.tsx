import Link from "next/link";
import { CopyReportLink } from "./CopyReportLink";
import { notFound } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api/client";
import type { Run } from "@/lib/api/runs";

interface Payload {
  repository: string;
  url: string;
  stack: Record<string, string[]>;
  evidence: Record<string, string[]>;
  snapshot: {health: {score: number; findings: {message: string; points: number}[]}};
}
interface Report {
  id: string; repository_id: string; commit_sha: string; completed_at: string; payload: Payload;
}
async function load(id: string) {
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) notFound();
  try {
    return await apiFetch<Report>(`/api/reports/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}
function findings(data: Payload) {
  return new Set([
    ...Object.entries(data.stack).flatMap(([group, values]) => values.map(value => `${group}: ${value}`)),
    ...Object.keys(data.evidence),
    ...data.snapshot.health.findings.map(f => `${f.message} (${f.points})`)
  ].sort());
}

export default async function ReportPage({params, searchParams}: {
  params: Promise<{id: string}>; searchParams: Promise<{compare?: string}>;
}) {
  const report = await load((await params).id);
  const data = report.payload;
  const history = await apiFetch<Run[]>(`/api/repositories/${report.repository_id}/runs`);
  const completed = history.filter(r => r.available);
  const index = completed.findIndex(r => r.id === report.id);
  const requested = (await searchParams).compare;
  const other = requested ? completed.find(r => r.id === requested && r.id !== report.id) : completed[index + 1];
  const previous = other && (await load(other.id)).payload;
  const current = findings(data);
  const before = previous && findings(previous);
  const commit = `${data.url}/tree/${report.commit_sha}`;
  return <main className="mx-auto max-w-4xl space-y-6 p-8">
    <Link className="text-accent" href={`/repositories/${report.repository_id}`}>Repository history</Link>
    <h1 className="text-2xl font-semibold">{data.repository} · Analysis report</h1>
    <CopyReportLink />
    <p>{new Date(report.completed_at).toISOString()} · <a className="underline" href={commit}>{report.commit_sha}</a></p>
    <section><h2 className="font-semibold">Findings · Health {data.snapshot.health.score}/100</h2>
      <ul>{Array.from(current, v => <li key={v}>{v}</li>)}</ul></section>
    <section><h2 className="font-semibold">File evidence</h2>
      {Object.entries(data.evidence).map(([label, files]) => <div key={label}>{label}<ul>{files.map(path =>
        <li key={path}><a className="text-accent underline" href={`${data.url}/blob/${report.commit_sha}/${path.split("/").map(encodeURIComponent).join("/")}`}>{path}</a></li>)}</ul></div>)}
      {!Object.keys(data.evidence).length && <p>No matching evidence files in this scan.</p>}</section>
    <section className="space-y-2"><h2 className="font-semibold">Compare runs</h2>
      {completed.length > 1 && <form><label>Compare against <select name="compare" defaultValue={other?.id} className="bg-background">
        {completed.filter(r => r.id !== report.id).map(r => <option key={r.id} value={r.id}>{new Date(r.created_at).toISOString()} · {r.commit_sha?.slice(0,8)}</option>)}
      </select></label> <button className="underline">Compare</button></form>}
      {before && previous ? <>
        <p>Health score: {previous.snapshot.health.score} → {data.snapshot.health.score}</p>
        <p>Added: {[...current].filter(v => !before.has(v)).join(", ") || "None"}</p>
        <p>Removed: {[...before].filter(v => !current.has(v)).join(", ") || "None"}</p>
      </> : <p>Select another completed run when available.</p>}
    </section>
  </main>;
}

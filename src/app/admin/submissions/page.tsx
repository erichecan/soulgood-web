import { getPrisma } from "@/lib/db/prisma";
import { deleteSubmission, markSubmissionReviewed } from "./actions";

const kindLabels: Record<string, string> = {
  contact: "Contact",
  venue: "Venue enquiry",
  membership: "Membership request",
};

export default async function AdminSubmissionsPage() {
  const submissions = await (await getPrisma()).formSubmission.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Form submissions</h1>
        <p className="mt-2 text-muted-foreground">Contact messages, venue enquiries and membership requests are visible to authorized administrators only.</p>
      </header>
      {submissions.length === 0 ? <p className="rounded-lg border bg-background p-6 text-muted-foreground">No submissions yet.</p> : (
        <div className="space-y-4">
          {submissions.map((submission) => (
            <article key={submission.id} className="rounded-lg border bg-background p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{kindLabels[submission.kind] ?? submission.kind} · {submission.status}</p>
                  <h2 className="mt-1 text-lg font-semibold">{submission.name}</h2>
                  <p className="text-sm"><a className="underline" href={`mailto:${submission.email}`}>{submission.email}</a>{submission.phone ? ` · ${submission.phone}` : ""}</p>
                  {submission.topic && <p className="mt-2 text-sm text-muted-foreground">Topic: {submission.topic}</p>}
                </div>
                <time className="text-sm text-muted-foreground" dateTime={submission.createdAt.toISOString()}>{submission.createdAt.toLocaleString("en-CA", { timeZone: "America/Toronto" })}</time>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm">{submission.message}</p>
              <p className="mt-4 text-xs text-muted-foreground">Consent recorded {submission.consentAt.toISOString()}</p>
              <div className="mt-4 flex gap-3">
                {submission.status !== "REVIEWED" && <form action={markSubmissionReviewed.bind(null, submission.id)}><button className="rounded-md border px-3 py-2 text-sm" type="submit">Mark reviewed</button></form>}
                <form action={deleteSubmission.bind(null, submission.id)}><button className="rounded-md border px-3 py-2 text-sm" type="submit">Delete</button></form>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

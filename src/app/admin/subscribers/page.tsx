import { getPrisma } from "@/lib/db/prisma";
import { deleteSubscriber } from "@/app/admin/submissions/actions";

export default async function AdminSubscribersPage() {
  const subscribers = await (await getPrisma()).newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Update subscribers</h1>
        <p className="mt-2 text-muted-foreground">Only people who checked the separate updates consent box appear here.</p>
      </header>
      {subscribers.length === 0 ? <p className="rounded-lg border bg-background p-6 text-muted-foreground">No subscribers yet.</p> : (
        <div className="divide-y rounded-lg border bg-background">
          {subscribers.map((subscriber) => (
            <div key={subscriber.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <a className="font-medium underline" href={`mailto:${subscriber.email}`}>{subscriber.email}</a>
                <p className="text-sm text-muted-foreground">Consent recorded {subscriber.consentAt.toISOString()}</p>
              </div>
              <form action={deleteSubscriber.bind(null, subscriber.id)}><button className="rounded-md border px-3 py-2 text-sm" type="submit">Remove</button></form>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

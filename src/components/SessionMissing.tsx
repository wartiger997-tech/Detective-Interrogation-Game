import Link from "next/link";
import { ArrowLeft, DatabaseZap, Fingerprint } from "lucide-react";

/**
 * Shown when a session cannot be loaded. On Vercel this almost always means
 * Upstash Redis env vars are missing, so each serverless instance has its own
 * empty memory store.
 */
export default function SessionMissing({
  production,
  redisConfigured,
}: {
  production: boolean;
  redisConfigured: boolean;
}) {
  const storageIssue = production && !redisConfigured;

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-5 py-16 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl border border-amber/40 bg-amber/10">
        {storageIssue ? (
          <DatabaseZap className="h-7 w-7 text-amber" />
        ) : (
          <Fingerprint className="h-7 w-7 text-amber" />
        )}
      </span>

      <p className="label mt-6">
        {storageIssue ? "Deployment setup" : "Session expired"}
      </p>
      <h1 className="display mt-2 text-3xl text-parchment">
        {storageIssue ? "Session storage isn’t configured." : "This case has gone cold."}
      </h1>

      <p className="mt-4 text-sm leading-relaxed text-muted">
        {storageIssue ? (
          <>
            Production serverless instances don’t share memory. Add{" "}
            <code className="rounded bg-panel2 px-1.5 py-0.5 text-[11px] text-amber-soft">
              UPSTASH_REDIS_REST_URL
            </code>{" "}
            and{" "}
            <code className="rounded bg-panel2 px-1.5 py-0.5 text-[11px] text-amber-soft">
              UPSTASH_REDIS_REST_TOKEN
            </code>{" "}
            in Vercel → Settings → Environment Variables, then redeploy.
          </>
        ) : (
          <>
            The session is missing or older than 24 hours. Start a new case — it
            only takes a moment.
          </>
        )}
      </p>

      <div className="mt-7 flex flex-col gap-2 sm:flex-row">
        <Link href="/" className="btn-primary">
          <ArrowLeft className="h-4 w-4" /> Back to the manor
        </Link>
      </div>

      {storageIssue && (
        <p className="mt-6 text-[11px] leading-relaxed text-muted/70">
          Local development works without Redis. Production needs it because
          Vercel runs each request in a separate instance.
        </p>
      )}
    </div>
  );
}
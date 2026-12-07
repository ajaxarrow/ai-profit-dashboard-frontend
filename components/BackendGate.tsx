"use client";
import { useEffect, useState } from "react";
import Logo from "./Logo";

/** Holds the app back until the backend answers its health check: a sleeping free server takes up to a minute. */
export default function BackendGate({ children }: { children: React.ReactNode }) {
  const [up, setUp] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    let stop = false;
    const started = Date.now();
    async function ping() {
      try {
        const r = await fetch("/api/config/", { cache: "no-store", signal: AbortSignal.timeout(10_000) });
        // check the body too: a waking host can answer 200 with its own HTML holding page
        if (r.ok && typeof (await r.json()).read_only === "boolean") return !stop && setUp(true);
      } catch {}
      if (stop) return;
      setSlow(Date.now() - started > 90_000);
      setTimeout(ping, 3000);
    }
    ping();
    return () => { stop = true; };
  }, []);

  if (up) return children;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-frame p-6">
      <div role="status" className="card flex w-full max-w-[420px] flex-col items-center px-8 py-10 text-center">
        <Logo className="size-12" />
        <div className="mt-6 size-8 animate-spin rounded-full border-[3px] border-line2 border-t-pos" aria-hidden />
        <h1 className="serif mt-6 text-[26px] leading-tight">Still setting up</h1>
        <p className="mt-2 text-[13.5px] text-ink2">
          {slow
            ? "This is taking longer than usual. We keep trying, and the app opens by itself once the server answers."
            : "The server is waking up. This can take up to a minute, and the app opens by itself."}
        </p>
      </div>
    </div>
  );
}

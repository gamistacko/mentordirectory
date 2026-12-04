"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function VisibilityControls({
  status,
  availability,
  acceptingRequests,
}: {
  status: string;
  availability: string;
  acceptingRequests: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState("");

  async function run(action: "publish" | "hide" | "unavailable" | "available") {
    setBusy(action);
    await fetch("/api/mentor-visibility", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    setBusy("");
    router.refresh();
  }

  const visible = status === "PUBLISHED";
  const available = availability !== "UNAVAILABLE" && acceptingRequests;

  return (
    <div className="flex flex-wrap gap-2">
      {!visible ? (
        <button type="button" onClick={() => run("publish")} disabled={Boolean(busy)} className="btn-solid px-3.5 py-1.5 text-[12px]">
          {busy === "publish" ? "…" : status === "HIDDEN" ? "Republish profile" : "Submit for review"}
        </button>
      ) : (
        <button type="button" onClick={() => run("hide")} disabled={Boolean(busy)} className="btn-outline px-3.5 py-1.5 text-[12px]">
          {busy === "hide" ? "…" : "Hide profile"}
        </button>
      )}
      {available ? (
        <button
          type="button"
          onClick={() => run("unavailable")}
          disabled={Boolean(busy)}
          className="btn-outline px-3.5 py-1.5 text-[12px]"
        >
          {busy === "unavailable" ? "…" : "Mark unavailable"}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => run("available")}
          disabled={Boolean(busy)}
          className="btn-outline px-3.5 py-1.5 text-[12px]"
        >
          {busy === "available" ? "…" : "Mark available"}
        </button>
      )}
    </div>
  );
}

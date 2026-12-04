"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  active: boolean;
  mentors: number;
};

export default function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState({ name: "", description: "", icon: "◇" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", description: "", icon: "" });

  async function post(payload: Record<string, unknown>) {
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/actions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Action failed.");
      return false;
    }
    router.refresh();
    return true;
  }

  async function create(event: React.FormEvent) {
    event.preventDefault();
    const ok = await post({ type: "category", action: "create", ...draft });
    if (ok) setDraft({ name: "", description: "", icon: "◇" });
  }

  return (
    <div className="space-y-6">
      <form onSubmit={create} className="rounded-[3px] border border-line bg-surface p-4">
        <p className="eyebrow">Create a category</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_80px]">
          <input
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            placeholder="Category name"
            className="field"
            required
            minLength={2}
          />
          <input
            value={draft.icon}
            onChange={(event) => setDraft({ ...draft, icon: event.target.value })}
            placeholder="Icon"
            maxLength={4}
            className="field text-center"
            aria-label="Icon glyph"
          />
        </div>
        <textarea
          value={draft.description}
          onChange={(event) => setDraft({ ...draft, description: event.target.value })}
          placeholder="A short description of the field"
          rows={2}
          className="field mt-3 resize-none"
        />
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-[11px] text-ink-faint">Categories appear on the homepage and the category index.</p>
          <button type="submit" disabled={busy} className="btn-solid px-4 py-1.5 text-[12px]">
            {busy ? "…" : "Create category"}
          </button>
        </div>
        {error ? <p className="mt-2 text-[12px] text-destructive">{error}</p> : null}
      </form>

      <div className="overflow-x-auto rounded-[3px] border border-line bg-surface">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line text-2xs uppercase tracking-[0.08em] text-ink-faint">
              <th className="px-4 py-2.5 font-medium">Category</th>
              <th className="px-3 py-2.5 font-medium">Mentors</th>
              <th className="px-3 py-2.5 font-medium">Visible</th>
              <th className="px-3 py-2.5 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-b border-line align-top last:border-0">
                <td className="px-4 py-3">
                  {editing === category.id ? (
                    <div className="space-y-2">
                      <input
                        value={editForm.name}
                        onChange={(event) => setEditForm({ ...editForm, name: event.target.value })}
                        className="field py-1.5 text-[12px]"
                      />
                      <textarea
                        value={editForm.description}
                        onChange={(event) => setEditForm({ ...editForm, description: event.target.value })}
                        rows={2}
                        className="field resize-none py-1.5 text-[12px]"
                      />
                    </div>
                  ) : (
                    <>
                      <p className="text-[13.5px] text-ink">
                        <span className="mr-2 text-ink-faint">{category.icon}</span>
                        {category.name}
                      </p>
                      <p className="text-[12px] leading-5 text-ink-soft">{category.description}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-ink-faint">/{category.slug}</p>
                    </>
                  )}
                </td>
                <td className="px-3 py-3 font-mono text-[11px] text-ink-soft">{category.mentors}</td>
                <td className="px-3 py-3 text-[12px] text-ink-soft">{category.active ? "Yes" : "Hidden"}</td>
                <td className="px-3 py-3">
                  {editing === category.id ? (
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await post({
                            type: "category",
                            action: "update",
                            id: category.id,
                            ...editForm,
                          });
                          if (ok) setEditing(null);
                        }}
                        disabled={busy}
                        className="rounded-[2px] bg-ink px-2.5 py-1 text-[11px] text-paper"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditing(null)}
                        className="rounded-[2px] border border-line px-2.5 py-1 text-[11px] text-ink-soft"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(category.id);
                          setEditForm({
                            name: category.name,
                            description: category.description,
                            icon: category.icon,
                          });
                        }}
                        className="rounded-[2px] border border-line px-2.5 py-1 text-[11px] text-ink-soft hover:border-ink/30 hover:text-ink"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          post({
                            type: "category",
                            action: "update",
                            id: category.id,
                            active: !category.active,
                          })
                        }
                        disabled={busy}
                        className="rounded-[2px] border border-line px-2.5 py-1 text-[11px] text-ink-soft hover:border-ink/30 hover:text-ink"
                      >
                        {category.active ? "Hide" : "Show"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!window.confirm(`Delete ${category.name}?`)) return;
                          post({ type: "category", action: "delete", id: category.id });
                        }}
                        disabled={busy}
                        className="rounded-[2px] border border-destructive/30 px-2.5 py-1 text-[11px] text-destructive hover:bg-destructive/5"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] leading-5 text-ink-faint">
        A category can only be deleted when no mentors are attached to it. Hide it instead if it is still
        in use.
      </p>
    </div>
  );
}

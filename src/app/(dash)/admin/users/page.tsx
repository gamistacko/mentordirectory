import PageHeading from "@/components/page-heading";
import AdminActionButton from "@/components/admin-action-button";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 300,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      location: true,
      createdAt: true,
      _count: { select: { requests: true, saved: true } },
    },
  });

  return (
    <>
      <PageHeading
        eyebrow="Users"
        title="Registered accounts"
        description="Account status and roles. Suspending an account signs the person out of protected pages on their next request."
      />

      <div className="mt-6 overflow-x-auto rounded-[3px] border border-line bg-surface">
        <table className="w-full min-w-[820px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line text-2xs uppercase tracking-[0.08em] text-ink-faint">
              <th className="px-4 py-2.5 font-medium">Account</th>
              <th className="px-3 py-2.5 font-medium">Role</th>
              <th className="px-3 py-2.5 font-medium">Status</th>
              <th className="px-3 py-2.5 font-medium">Activity</th>
              <th className="px-3 py-2.5 font-medium">Joined</th>
              <th className="px-3 py-2.5 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-line last:border-0 align-top">
                <td className="px-4 py-3">
                  <p className="text-[13.5px] text-ink">{user.name}</p>
                  <p className="text-[11.5px] text-ink-faint">{user.email}</p>
                  {user.location ? <p className="font-mono text-[10px] text-ink-faint">{user.location}</p> : null}
                </td>
                <td className="px-3 py-3">
                  <span className="rounded-[2px] border border-line px-1.5 py-0.5 text-2xs uppercase tracking-[0.08em] text-ink-soft">
                    {user.role}
                  </span>
                </td>
                <td className="px-3 py-3">
                  <span
                    className={
                      user.status === "ACTIVE"
                        ? "text-[12px] text-accent"
                        : "text-[12px] text-destructive"
                    }
                  >
                    {user.status === "ACTIVE" ? "Active" : "Suspended"}
                  </span>
                </td>
                <td className="px-3 py-3 font-mono text-[11px] text-ink-soft">
                  {user._count.requests} req · {user._count.saved} saved
                </td>
                <td className="px-3 py-3 font-mono text-[10px] text-ink-faint">{formatDate(user.createdAt)}</td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {user.status === "ACTIVE" ? (
                      <AdminActionButton
                        label="Suspend"
                        tone="danger"
                        confirmText={`Suspend ${user.name}?`}
                        payload={{ type: "user", id: user.id, action: "suspend" }}
                      />
                    ) : (
                      <AdminActionButton
                        label="Activate"
                        payload={{ type: "user", id: user.id, action: "activate" }}
                      />
                    )}
                    {user.role !== "ADMIN" ? (
                      <AdminActionButton
                        label="Make admin"
                        payload={{ type: "user", id: user.id, action: "make_admin" }}
                      />
                    ) : (
                      <AdminActionButton
                        label="Make user"
                        payload={{ type: "user", id: user.id, action: "make_user" }}
                      />
                    )}
                    {user.role === "USER" ? (
                      <AdminActionButton
                        label="Make mentor"
                        payload={{ type: "user", id: user.id, action: "make_mentor" }}
                      />
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-[11px] leading-5 text-ink-faint">
        You cannot change your own role or status — another administrator must do it. Email addresses are
        visible only here, never on public pages.
      </p>
    </>
  );
}

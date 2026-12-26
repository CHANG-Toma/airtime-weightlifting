import { AdminUsersPanel } from "@/components/admin/AdminUsersPanel";
import { CreateUserForm } from "@/components/admin/CreateUserForm";
import { adminCopy } from "@/components/admin/copy";
import { requireAdminSession } from "@/lib/auth/admin";
import { listAdminUsers } from "@/lib/data/admin-users";

export const instant = false;

export const metadata = {
  title: adminCopy.title,
  robots: { index: false, follow: false },
};

export default async function CoachAccountsPage() {
  await requireAdminSession();
  const users = await listAdminUsers();

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-2xl uppercase tracking-tight text-ink">
          {adminCopy.title}
        </h1>
        <p className="text-sm leading-relaxed text-muted">{adminCopy.support}</p>
      </header>
      <CreateUserForm />
      <AdminUsersPanel users={users} />
    </div>
  );
}
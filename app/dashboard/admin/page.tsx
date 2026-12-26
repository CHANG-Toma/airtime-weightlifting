import { AdminUsersPanel } from "@/components/admin/AdminUsersPanel";
import { CreateUserForm } from "@/components/admin/CreateUserForm";
import { adminCopy } from "@/components/admin/copy";
import { listAdminUsers } from "@/lib/data/admin-users";

export const instant = false;

export const metadata = {
  title: adminCopy.title,
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const users = await listAdminUsers();

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-5">
        <p className="text-sm leading-relaxed text-muted">{adminCopy.support}</p>
        <CreateUserForm />
      </div>
      <AdminUsersPanel users={users} />
    </div>
  );
}
import { CreateUserForm } from "@/components/admin/CreateUserForm";
import { adminCopy } from "@/components/admin/copy";

export const instant = false;

export const metadata = {
  title: adminCopy.title,
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm leading-relaxed text-muted">{adminCopy.support}</p>
      <CreateUserForm />
    </div>
  );
}
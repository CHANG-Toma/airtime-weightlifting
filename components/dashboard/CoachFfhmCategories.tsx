import { FfhmCategoriesPanel } from "@/components/dashboard/FfhmCategoriesPanel";
import { dashboardCopy } from "@/components/dashboard/copy";
import type { getFfhmCategoriesReference } from "@/lib/data/ffhm-reference";

type Data = Awaited<ReturnType<typeof getFfhmCategoriesReference>>;

export function CoachFfhmCategories({ data }: { data: Data }) {
  const copy = dashboardCopy.importsPage;
  return (
    <FfhmCategoriesPanel
      data={data}
      title={copy.categoriesTitle}
      support={copy.categoriesSupport}
    />
  );
}

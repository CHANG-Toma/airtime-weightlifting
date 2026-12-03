import { FfhmCategoriesPanel } from "@/components/dashboard/FfhmCategoriesPanel";
import { dashboardCopy } from "@/components/dashboard/copy";
import type { getFfhmCategoriesReference } from "@/lib/data/ffhm-reference";

type Categories = Awaited<ReturnType<typeof getFfhmCategoriesReference>>;

export function AdherentFfhm({
  categories,
  highlightedWeight,
}: {
  categories: Categories;
  highlightedWeight?: string | null;
}) {
  const copy = dashboardCopy.adherent;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col animate-rise">
      <FfhmCategoriesPanel
        data={categories}
        title={copy.ffhmPageTitle}
        support={copy.ffhmCategoriesSupport}
        showScoresheetLink={false}
        highlightedWeight={highlightedWeight ?? null}
      />
    </div>
  );
}

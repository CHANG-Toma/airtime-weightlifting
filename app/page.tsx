import { ClubSection } from "@/components/home/ClubSection";
import { Hero } from "@/components/home/Hero";
import { PlatformSection } from "@/components/home/PlatformSection";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HashScroll } from "@/components/ui/HashScroll";

export default function Home() {
  return (
    <>
      <HashScroll />
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <PlatformSection />
        <ClubSection />
      </main>
      <SiteFooter />
    </>
  );
}

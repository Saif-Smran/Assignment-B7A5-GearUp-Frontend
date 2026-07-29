import GearGrid from "./_components/gear-grid";
import CategoryFilters from "./_components/category-filters";
import HeroSection from "./_components/hero-section";

export default function Home() {
  return (
    <div>
      <HeroSection />
      <CategoryFilters />
      <GearGrid />
    </div>
  );
}

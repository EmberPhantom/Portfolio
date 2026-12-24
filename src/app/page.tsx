import { getPersonalAssets } from "@/lib/assets";
import { DotsPortfolio } from "@/components/dots/DotsPortfolio";

export default function HomePage() {
  const assets = getPersonalAssets();

  return (
    <DotsPortfolio
      hasResume={assets.hasResume}
      resumePath={assets.resumePath}
    />
  );
}

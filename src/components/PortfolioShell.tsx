"use client";

import { useCallback, useState } from "react";
import type { ProjectCategory } from "@/data/projects";
import { HeroSection } from "@/components/hero/HeroSection";
import { FlagshipSpotlight } from "@/components/sections/FlagshipSpotlight";
import { SystemsIndex } from "@/components/sections/SystemsIndex";
import { ExperienceLedger } from "@/components/sections/ExperienceLedger";
import { CapabilitiesMatrix } from "@/components/sections/CapabilitiesMatrix";
import { EthosSection } from "@/components/sections/EthosSection";
import { ConnectSection } from "@/components/sections/ConnectSection";

interface PortfolioShellProps {
  hasProfilePhoto: boolean;
  profilePhotoPath: string;
  hasResume: boolean;
  resumePath: string;
}

export function PortfolioShell({
  hasProfilePhoto,
  profilePhotoPath,
  hasResume,
  resumePath,
}: PortfolioShellProps) {
  const [activeCategory, setActiveCategory] = useState<"all" | ProjectCategory>("all");

  const handleSelectFromTopology = useCallback((category: ProjectCategory) => {
    setActiveCategory(category);
    const target = document.getElementById("systems");
    if (target) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }
  }, []);

  return (
    <>
      <HeroSection onSelectCategory={handleSelectFromTopology} />
      <FlagshipSpotlight />
      <SystemsIndex
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />
      <ExperienceLedger />
      <CapabilitiesMatrix />
      <EthosSection
        hasProfilePhoto={hasProfilePhoto}
        profilePhotoPath={profilePhotoPath}
      />
      <ConnectSection hasResume={hasResume} resumePath={resumePath} />
    </>
  );
}

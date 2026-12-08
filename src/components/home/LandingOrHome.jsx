"use client";

import { useEffect, useRef, useState } from "react";
import { useLocationStore } from "@/store/useLocationStore";
import { LandingHero } from "@/components/home/LandingHero";
import { HowItWorksSection } from "@/components/home/HowItWorksSection";
import { WelcomeOfferBanner } from "@/components/home/WelcomeOfferBanner";
import { HomeChefsSection } from "@/components/home/HomeChefsSection";
import { HomeDiscoveryShell } from "@/components/home/HomeDiscoveryShell";

export function LandingOrHome() {
  const hasSelectedLocation = useLocationStore((s) => s.hasSelectedLocation);
  const [hydrated, setHydrated] = useState(false);
  const addressInputRef = useRef(null);

  useEffect(() => {
    Promise.resolve().then(() => setHydrated(true));
  }, []);

  const focusAddressInput = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => addressInputRef.current?.focus(), 300);
  };

  if (hydrated && hasSelectedLocation) {
    return <HomeDiscoveryShell />;
  }

  return (
    <div>
      <LandingHero addressInputRef={addressInputRef} />
      <HowItWorksSection />
      <WelcomeOfferBanner onOrderNow={focusAddressInput} />
      <HomeChefsSection />
    </div>
  );
}

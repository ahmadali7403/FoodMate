import { MapPin, Truck, UtensilsCrossed } from "lucide-react";

const STEPS = [
  {
    step: "01",
    title: "Set your location",
    description:
      "Enter your street address or tap GPS to see open restaurants and home chefs delivering near you.",
    icon: MapPin,
    accent: "bg-pinkSoft text-primary",
  },
  {
    step: "02",
    title: "Choose your meal",
    description:
      "Explore local favorites, customize spice levels, portions, and add-ons, and add them to your cart.",
    icon: UtensilsCrossed,
    accent: "bg-orange/15 text-orange",
  },
  {
    step: "03",
    title: "Fast delivery or pick-up",
    description:
      "Track your order step by step in real time and pay easily at your doorstep with Cash on Delivery.",
    icon: Truck,
    accent: "bg-success/15 text-success",
  },
];

export function HowItWorksSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-8 space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-primary">
          Simple & Fast
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-text">How it works</h2>
        <p className="text-sm text-muted">
          From craving to doorstep in three effortless steps.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.step}
              className="relative rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)] hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.accent}`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-xs font-bold text-muted/60">{item.step}</span>
              </div>
              <h3 className="text-base font-bold text-text mb-1.5">{item.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{item.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

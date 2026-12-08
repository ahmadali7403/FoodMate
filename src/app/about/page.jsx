export const metadata = { title: "About FoodMate" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-4">
      <h1 className="text-2xl font-bold text-text">About FoodMate</h1>
      <p className="text-sm text-muted leading-relaxed">
        FoodMate (foodmate.pk) connects customers across Pakistan with local
        restaurants, popular brands, and verified home chefs.
      </p>
    </div>
  );
}

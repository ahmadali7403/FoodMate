export const metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-4">
      <h1 className="text-2xl font-bold text-text">Terms &amp; Conditions</h1>
      <p className="text-sm text-muted leading-relaxed">
        All menu prices, delivery charges, taxes, and discounts are verified server-side
        by the FoodMate backend before order confirmation.
      </p>
    </div>
  );
}

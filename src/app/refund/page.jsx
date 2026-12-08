export const metadata = { title: "Refund Policy" };

export default function RefundPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-4">
      <h1 className="text-2xl font-bold text-text">Refund Policy</h1>
      <p className="text-sm text-muted leading-relaxed">
        Orders on FoodMate are fulfilled via Cash on Delivery. Customers can cancel
        pending orders before restaurant acceptance.
      </p>
    </div>
  );
}

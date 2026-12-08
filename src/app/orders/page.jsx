import { OrdersHistoryPage } from "@/components/orders/OrdersHistoryPage";

export const metadata = {
  title: "My Orders — FoodMate",
  description: "View your past and active FoodMate orders, receipts, and reorder favorites.",
};

export default function OrdersPage() {
  return <OrdersHistoryPage />;
}

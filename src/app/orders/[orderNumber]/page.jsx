import { TrackOrderPage } from "@/components/orders/TrackOrderPage";

export const metadata = {
  title: "Track Your Order — FoodMate",
  description: "Track your live FoodMate order status and chat with the restaurant.",
};

export default async function OrderTrackingRoute({ params }) {
  const { orderNumber } = await params;
  return <TrackOrderPage orderNumber={decodeURIComponent(orderNumber)} />;
}

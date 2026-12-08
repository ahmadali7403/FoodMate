import { RestaurantMenuPage } from "@/components/restaurants/RestaurantMenuPage";

export const metadata = {
  title: "Restaurant Menu — FoodMate",
  description: "Explore the full menu, customize your meal, and order on FoodMate.",
};

export default async function RestaurantSlugPage({ params }) {
  const { slug } = await params;
  return <RestaurantMenuPage slug={slug} />;
}

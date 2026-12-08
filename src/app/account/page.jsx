import { AccountProfilePage } from "@/components/account/AccountProfilePage";

export const metadata = {
  title: "My Account — FoodMate",
  description: "Manage your FoodMate profile, password, and delivery details.",
};

export default function AccountRoute() {
  return <AccountProfilePage />;
}

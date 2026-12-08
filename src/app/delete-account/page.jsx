import { DeleteAccountPage } from "@/components/account/DeleteAccountPage";

export const metadata = {
  title: "Delete Account — FoodMate",
  description: "Permanently delete your FoodMate customer account and data.",
};

export default function DeleteAccountRoute() {
  return <DeleteAccountPage />;
}

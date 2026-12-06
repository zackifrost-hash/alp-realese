import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { listInvitees } from "@/lib/store";
import { EVENT, siteUrl, rsvpOpen } from "@/lib/config";
import Dashboard from "./Dashboard";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin · The ALP Hideaway" };

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const invitees = await listInvitees();
  return <Dashboard initial={invitees} baseUrl={siteUrl()} roomsTotal={EVENT.roomsTotal} open={rsvpOpen()} deadline={EVENT.rsvpDeadline} />;
}

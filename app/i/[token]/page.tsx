import { notFound } from "next/navigation";
import InviteView from "../../InviteView";
import { getInvitee, saveInvitee } from "@/lib/store";
import { EVENT, rsvpOpen } from "@/lib/config";
import { toPublic } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const inv = await getInvitee(token);
  if (!inv) notFound();
  if (!inv.openedAt) {
    inv.openedAt = new Date().toISOString();
    try { await saveInvitee(inv); } catch {}
  }
  return (
    <InviteView
      invite={toPublic(inv)}
      open={rsvpOpen()}
      contactEmail={EVENT.contactEmail}
      mapsUrl={EVENT.mapsUrl}
      instagram={EVENT.instagram}
      instagramHandle={EVENT.instagramHandle}
    />
  );
}

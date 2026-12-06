import InviteView from "./InviteView";
import { EVENT } from "@/lib/config";

export default function Home() {
  return (
    <InviteView
      invite={null}
      open={false}
      contactEmail={EVENT.contactEmail}
      mapsUrl={EVENT.mapsUrl}
      instagram={EVENT.instagram}
      instagramHandle={EVENT.instagramHandle}
    />
  );
}

export type InviteType = "guest" | "partner";
export type Lang = "sv" | "en";
export type Status = "pending" | "yes" | "no";

export interface Rsvp {
  attending: boolean;
  name: string;
  email: string;
  phone: string;
  dietary: string;
  message: string;
  // partner only
  company?: string;
  role?: string;
  orgNr?: string;
  plusOne?: boolean;
  plusOneName?: string;
  plusOneDietary?: string;
  overnight?: boolean;
  respondedAt: string;
}

export interface Invitee {
  token: string;
  type: InviteType;
  name: string;
  email: string;
  company: string;
  lang: Lang;
  note: string; // internal note, admin only
  createdAt: string;
  updatedAt: string;
  openedAt?: string;
  rsvp?: Rsvp;
}

export function statusOf(i: Invitee): Status {
  if (!i.rsvp) return "pending";
  return i.rsvp.attending ? "yes" : "no";
}

/** Public view of an invitee, safe to send to the browser on the invite page. */
export interface PublicInvite {
  token: string;
  type: InviteType;
  name: string;
  email: string;
  company: string;
  lang: Lang;
  rsvp?: Rsvp;
}

export function toPublic(i: Invitee): PublicInvite {
  return { token: i.token, type: i.type, name: i.name, email: i.email, company: i.company, lang: i.lang, rsvp: i.rsvp };
}

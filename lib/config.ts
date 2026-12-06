export const EVENT = {
  // 7 January 2027, 11:30 Stockholm time
  startsAt: "2027-01-07T11:30:00+01:00",
  // RSVP closes at the end of Monday 14 December 2026, Stockholm time
  rsvpDeadline: "2026-12-14T23:59:59+01:00",
  venue: "Ellery Beach House",
  area: "Lidingö, Stockholm",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Ellery+Beach+House+Liding%C3%B6",
  instagram: "https://www.instagram.com/alppoucheurope/",
  instagramHandle: "@alppoucheurope",
  contactEmail: "zack@zafgroup.se",
  roomsTotal: Number(process.env.ROOMS_TOTAL || 74),
};

export function rsvpOpen(now = new Date()): boolean {
  if (process.env.RSVP_FORCE_OPEN === "1") return true;
  return now.getTime() <= new Date(EVENT.rsvpDeadline).getTime();
}

export function siteUrl(): string {
  return (process.env.SITE_URL || "https://alp.zafgroup.se").replace(/\/$/, "");
}

# The ALP Hideaway – inbjudan & OSA

Eventsajt för ALP-lanseringen 7 januari 2027 på Ellery Beach House. Next.js på Vercel, OSA-svar i en privat Vercel Blob-lagring.

- `/i/<token>` – personlig inbjudan (gäst eller partner), SV/EN, OSA-formulär
- `/admin` – lista, statistik, rumsräkning, skapa personliga länkar, CSV-export
- `/` – publik teaser utan formulär

## Miljövariabler
| Nyckel | Beskrivning |
| --- | --- |
| `BLOB_STORE_ID` | Sätts automatiskt när Blob-lagringen kopplas till projektet (inloggning sker via Vercel OIDC) |
| `ADMIN_PASSWORD` | Lösenord till /admin |
| `SESSION_SECRET` | Slumpsträng för inloggningscookien |
| `SITE_URL` | `https://alp.zafgroup.se` |
| `ROOMS_TOTAL` | Antal rum för partners (standard 74) |
| `RSVP_FORCE_OPEN` | `1` håller OSA öppet efter 14 december |

Lokalt: `npm i && ADMIN_PASSWORD=test npm run dev` (sparar då svar i `.data/`).

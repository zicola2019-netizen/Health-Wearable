# Smart wearable health interface

An interactive watch and phone interface for a health wearable: heart rate and SpO2 on the wrist, the
same numbers plus a rolling trend on the phone, four device states (rest, sleep, stress, fall) and a
fall state that arms a WhatsApp SOS with the current vitals.

Vitals are simulated in this build. There is no sensor attached: the interface is what this repo shows.

**Stack:** Next.js (App Router), TypeScript, plain CSS, SVG charts. No UI kit.

## Run

```bash
npm install
npm run dev     # http://localhost:3000
```

## Deploy

Vercel detects Next.js. No environment variables needed.

## Where things live

- `src/app/page.tsx` - the whole demo: state machine, charts, watch and phone surfaces
- `src/app/globals.css` - styling

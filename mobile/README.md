# EcoTaxPay for iPhone and Android

One app in React Native (Expo SDK 58). It is a second way into the same platform: same server, accounts, data and rules as app.ecotaxpay.com. No separate database, nothing hardcoded, no web page inside a frame.

- `src/app` screens (each file is a route) · `src/parts` shared pieces · `src/ui` design system · `src/lib` server, login, notifications
- Words, formats, icons and card brands come from the website's `../src` (`@/…`); app-only words are in `src/i18n/app.ts`
- The server side is `../src/app/api/mobile/v1/*`, on top of the same functions the website uses (`../src/lib/hostOps.ts`)

## Rules
- Never import `taxRules`, `guide` or `@/lib/mobile` into the app (types only): the server does all calculations.
- Nothing secret in `app.config.ts` or any `EXPO_PUBLIC_*` value: anyone can read what is inside an app.
- Only the server decides that a payment is confirmed, and only when the host says so (or their own Stripe does).
- No sign-up, prices to buy, or purchase links in the app: see "Store rules" in `RELEASE.md`.

## Work on it
    npm install
    npx tsc --noEmit
    npm run web        # test build in a browser on port 3978; needs the website running on port 3977
    npx expo start     # on a phone, with a development build
Change the server side first and publish it before the app that needs it: old apps stay on people's phones, so never remove or rename a field in `/api/mobile/v1`.

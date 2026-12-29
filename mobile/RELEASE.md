# Putting EcoTaxPay in the stores

## Only Scott can do these
1. Publish the server side (branch `mobile-app` merged into staging, then `publish-ecotaxpay`). The app can't log in to the live service before this.
2. Expo account (expo.dev). Builds run on their computers, so this Mac doesn't need Xcode or Android Studio.
3. Apple Developer membership (paid yearly) and Google Play Console (paid once).
   Google asks new personal accounts to run a closed test with real testers for two weeks before going public. Check the current rule when signing up; a business account may avoid it.
4. Create a review account for Apple and Google on the live site.
5. Read `store/listing.md`, accept the stores' terms, press Submit.

## Steps, in order
    npx eas-cli login
    npx eas-cli init                     # gives the project id
    npx eas-cli env:create --name EXPO_PROJECT_ID --value <id> --environment production --visibility plaintext
    npx eas-cli build --profile preview --platform android    # a file to install on an Android phone
    npx eas-cli build --profile preview --platform ios        # needs the Apple membership and the iPhone registered
Then test on real phones (list below), and only after that:
    npx eas-cli build --profile production --platform all
    npx eas-cli submit --platform ios
    npx eas-cli submit --platform android
Notifications also need: Android, a Firebase key added to Expo (`eas credentials`); iPhone, the push key EAS offers to create.

## Must be tested on a real iPhone and a real Android phone
None of this can be checked in a browser, and none of it has been yet:
- [ ] Notifications: arrive, open the right payment, stop after logging out
- [ ] Face ID / fingerprint lock, and what shows when switching apps
- [ ] Login kept after restarting the phone
- [ ] Opening receipts, proofs and CSV files; choosing a bank statement or spreadsheet
- [ ] WhatsApp and email buttons
- [ ] Back gesture and the "leave without saving" question
- [ ] Keyboard never covers a field; very large text; VoiceOver and TalkBack
- [ ] Dates and amounts in Maltese and German

## Store rules this app follows
- No registration, purchase, plan change or link to buy (Apple 3.1.3(f), free companion to a paid web tool; Google Play "consumption-only"). Apple may still ask for in-app purchase: its rule names examples and doesn't say if the list is complete. If so, answer with the review notes first; don't add a payment system before deciding what Apple's share does to the price.
- Accounts can't be created in the app, so Apple's in-app account deletion rule (5.1.1(v)) shouldn't apply. Google's own deletion rule wasn't confirmed: check it in the Play Console form.
- Encryption: only standard HTTPS (`usesNonExemptEncryption: false`).

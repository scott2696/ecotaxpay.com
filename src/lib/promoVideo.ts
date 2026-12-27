// The 30-second film on the homepage, described once for the schema and the sitemap. The film is in English.
// New version of the film: update the files in public/media and PROMO_UPDATED.
import { absolute } from "./seo";

export const PROMO_UPDATED = "2026-12-27";

export const promoVideo = () => ({
  title: "Eco Tax Pay in 30 seconds: collect eco-tax before your guests arrive",
  description: "How holiday-rental hosts collect tourist tax with Eco Tax Pay: add your property, send one link, the guest pays online, you confirm the payment, and the guest gets the receipt and arrival guide.",
  file: absolute("/media/promo.mp4"),
  thumbnail: absolute("/media/promo-poster.jpg"),
  seconds: 30,
  uploaded: `${PROMO_UPDATED}T20:00:00+01:00`,
});

export function promoVideoSchema() {
  const v = promoVideo();
  return {
    "@type": "VideoObject",
    "@id": absolute("/#film"),
    name: v.title,
    description: v.description,
    thumbnailUrl: [v.thumbnail],
    uploadDate: v.uploaded,
    duration: `PT${v.seconds}S`,
    contentUrl: v.file,
    inLanguage: "en",
    isFamilyFriendly: true,
    about: { "@id": absolute("/#app") },
    publisher: { "@id": absolute("/#organization") },
    transcript: "Your guests just landed, and you're asking them for cash. The counting. The chasing. Every single booking. Let's rewind that. This is Eco Tax Pay. Add your property. Send one link. Your guests pay online. You confirm the payment. Then they get your arrival guide. So check-in is just, welcome. No cash. No chasing. Try it free at ecotaxpay.com.",
  };
}

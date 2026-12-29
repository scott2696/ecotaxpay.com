import { Image, View } from "react-native";
import { Icon } from "~/ui";
import { C } from "~/ui/theme";

// The same logos as the website (public/brands), drawn once as pictures by scripts/assets.py.
const LOGOS: Record<string, number> = {
  revolut: require("../../assets/brands/revolut.png"), paypal: require("../../assets/brands/paypal.png"), wise: require("../../assets/brands/wise.png"), bizum: require("../../assets/brands/bizum.png"),
  mbway: require("../../assets/brands/mbway.png"), satispay: require("../../assets/brands/satispay.png"), twint: require("../../assets/brands/twint.png"), wero: require("../../assets/brands/wero.png"),
};
const WIDE = new Set(["bizum", "mbway", "satispay", "twint", "wero"]);
export function MethodLogo({ id }: { id: string }) {
  const src = LOGOS[id];
  return (
    <View accessible={false} style={{ height: 32, width: WIDE.has(id) ? 66 : 34, borderRadius: 8, backgroundColor: src ? "#fff" : C.soft, alignItems: "center", justifyContent: "center" }}>
      {src ? <Image source={src} style={{ width: "82%", height: "68%" }} resizeMode="contain" /> : <Icon name={id === "bank" ? "bank" : id === "card" ? "card" : "link"} size={17} />}
    </View>
  );
}

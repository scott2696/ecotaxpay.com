import type { ReactNode } from "react";
import { Modal, Platform } from "react-native";
import { FullWindowOverlay } from "react-native-screens";

/**
 * Shown above everything, including open sheets and pop-up screens, which the phone draws over the app's own views.
 * `block`: covers the app (the lock). Without it, a short message that lets touches through.
 */
export function Over({ block, children }: { block?: boolean; children: ReactNode }) {
  if (Platform.OS === "ios") return <FullWindowOverlay unstable_accessibilityContainerViewIsModal={!!block}>{children}</FullWindowOverlay>;
  if (Platform.OS === "android" && block) return <Modal visible transparent={false} animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={() => undefined}>{children}</Modal>;
  return children;
}

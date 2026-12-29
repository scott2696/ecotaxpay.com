import { Redirect } from "expo-router";
/** The + in the middle of the bar opens the "new link" screen itself; this is only its place in the bar. */
export default function Create() {
  return <Redirect href="/new" />;
}

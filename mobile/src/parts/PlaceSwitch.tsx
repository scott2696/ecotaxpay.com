import { useState } from "react";
import { useI18n } from "~/i18n";
import { usePlace } from "~/lib/place";
import { useMe } from "~/lib/session";
import { Btn, OptionList, Sheet } from "~/ui";

/** "All properties" or one of them. Only shown to hosts with more than one. */
export function PlaceSwitch() {
  const { t } = useI18n();
  const { properties } = useMe();
  const place = usePlace();
  const [open, setOpen] = useState(false);
  if (properties.length < 2) return null;
  return (
    <>
      <Btn small kind="secondary" icon="building" label={`${place.name ?? t("switch.all")}  ▾`} hint={t("switch.label")} onPress={() => setOpen(true)} style={{ alignSelf: "flex-start", maxWidth: "100%" }} />
      <Sheet open={open} onClose={() => setOpen(false)} title={t("switch.label")}>
        <OptionList
          search={t("switch.search")} value={place.id || "all"}
          options={[{ value: "all", label: t("switch.all") }, ...properties.map((p) => ({ value: p.id, label: p.name, indent: p.room, sub: p.waiting ? t.plural("nav.toConfirm", p.waiting) : undefined }))]}
          onPick={(id) => { place.choose(id === "all" ? "" : id); setOpen(false); }}
        />
      </Sheet>
    </>
  );
}

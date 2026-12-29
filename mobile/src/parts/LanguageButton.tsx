import { useState } from "react";
import { LANGUAGES, useI18n } from "~/i18n";
import { refreshAll } from "~/lib/query";
import { Btn, OptionList, Sheet } from "~/ui";

export function LanguageSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { m, locale, setLocale } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={m("m.language")}>
      <OptionList options={LANGUAGES.map(([value, label]) => ({ value, label }))} value={locale} onPick={(l) => { setLocale(l); onClose(); void refreshAll(); }} />
    </Sheet>
  );
}
export function LanguageButton() {
  const { locale } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Btn small kind="secondary" icon="globe" label={LANGUAGES.find(([l]) => l === locale)![1]} onPress={() => setOpen(true)} />
      <LanguageSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}

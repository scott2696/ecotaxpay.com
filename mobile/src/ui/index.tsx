// The app's building blocks. Touch targets are at least 44 points high and every control has a spoken label.
import { useNavigation } from "expo-router";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AccessibilityInfo, ActivityIndicator, Animated, Image, KeyboardAvoidingView, Modal, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { PATHS, type IconName } from "@/components/iconPaths";
import { useI18n } from "~/i18n";
import { ApiError } from "~/lib/api";
import { Over } from "./Over";
import { C, F, R, SILVER, TONES, type Tone } from "./theme";

export type { IconName };
export const tap = () => { if (Platform.OS !== "web") void Haptics.selectionAsync(); };
export const buzz = (kind: "good" | "bad") => {
  if (Platform.OS !== "web") void Haptics.notificationAsync(kind === "good" ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
};

/** What went wrong, in the host's language. */
export function useErrorText() {
  const { t, m } = useI18n();
  return useCallback((e: unknown) => {
    if (!(e instanceof ApiError)) return t("common.error");
    if (e.code === "offline") return m("m.noConnection");
    if (e.code === "busy") return t("common.serverBusy");
    if (e.code === "auth") return m("m.sessionEnded");
    return e.message || t("common.error");
  }, [t, m]);
}

// ---------- Text, icons, logo ----------
const SIZES = { hero: 38, title: 26, h2: 18, body: 15, small: 13, tiny: 11.5 } as const;
type TxtProps = TextProps & { size?: keyof typeof SIZES; weight?: keyof typeof F; color?: string; center?: boolean; num?: boolean };
export function Txt({ size = "body", weight = "regular", color = C.ink, center, num, style, ...rest }: TxtProps) {
  const px = SIZES[size];
  return (
    <Text
      maxFontSizeMultiplier={size === "hero" || size === "title" ? 1.3 : 1.7}
      {...rest}
      style={[{ fontFamily: F[weight], fontSize: px, lineHeight: Math.round(px * (px > 20 ? 1.2 : 1.42)), color, letterSpacing: px > 20 ? -0.6 : 0 }, center && { textAlign: "center" }, num && { fontVariant: ["tabular-nums"] }, style]}
    />
  );
}
export const Muted = (p: TxtProps) => <Txt size="small" color={C.muted} {...p} />;

export function Icon({ name, size = 18, color = C.ink, stroke = 1.75 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  return (
    <View accessible={false} style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d={PATHS[name]} stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}
export const Logo = ({ size = 28 }: { size?: number }) => <Image source={require("../../assets/logo.png")} style={{ width: size, height: size }} accessible={false} />;

// ---------- Buttons ----------
type BtnProps = {
  label: string; onPress?: () => unknown; icon?: IconName; kind?: "primary" | "secondary" | "quiet" | "danger"; small?: boolean;
  busy?: boolean; disabled?: boolean; full?: boolean; style?: StyleProp<ViewStyle>; hint?: string; testID?: string;
};
export function Btn({ label, onPress, icon, kind = "primary", small, busy, disabled, full, style, hint, testID }: BtnProps) {
  const off = disabled || busy;
  const fg = kind === "primary" ? C.onAccent : kind === "danger" ? "#fff" : kind === "quiet" ? C.muted : C.ink;
  return (
    <Pressable
      onPress={() => { tap(); void onPress?.(); }}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      aria-disabled={!!off} aria-busy={!!busy}
      testID={testID}
      hitSlop={small ? 5 : 0}
      style={({ pressed }) => [
        s.btn, small ? s.btnSmall : null, full && { alignSelf: "stretch" },
        kind === "secondary" && { backgroundColor: "rgba(255,255,255,0.05)", borderColor: C.lineStrong },
        kind === "danger" && { backgroundColor: "#b91c1c", borderColor: "rgba(255,255,255,0.15)" },
        kind === "primary" && { overflow: "hidden", backgroundColor: SILVER[1] },
        { opacity: off ? 0.5 : pressed ? 0.78 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, style,
      ]}
    >
      {kind === "primary" && <LinearGradient colors={SILVER} style={StyleSheet.absoluteFill} />}
      {busy ? <ActivityIndicator size="small" color={fg} /> : icon ? <Icon name={icon} size={small ? 15 : 17} color={fg} stroke={2} /> : null}
      <Txt size={small ? "small" : "body"} weight="semi" color={fg} center style={{ flexShrink: 1 }} maxFontSizeMultiplier={1.4}>{label}</Txt>
    </Pressable>
  );
}
export function IconBtn({ name, label, onPress, color = C.ink, badge }: { name: IconName; label: string; onPress: () => void; color?: string; badge?: number }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} accessibilityRole="button" accessibilityLabel={label} hitSlop={4} style={({ pressed }) => [s.iconBtn, pressed && { backgroundColor: C.soft }]}>
      <Icon name={name} size={20} color={color} />
      {!!badge && <View style={s.dot} />}
    </Pressable>
  );
}
export function LinkText({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" accessibilityLabel={label} hitSlop={12} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1, alignSelf: "flex-start", paddingVertical: 4 })}>
      <Txt size="small" weight="medium" color={C.accent} style={{ textDecorationLine: "underline" }}>{label}</Txt>
    </Pressable>
  );
}

// ---------- Surfaces ----------
export function Card({ children, style, pad = true, onPress, label }: { children: ReactNode; style?: StyleProp<ViewStyle>; pad?: boolean; onPress?: () => void; label?: string }) {
  const inner = <><LinearGradient colors={[C.panelTop, C.panelBottom]} style={StyleSheet.absoluteFill} />{children}</>;
  if (!onPress) return <View style={[s.card, pad && s.pad, style]}>{inner}</View>;
  return (
    <Pressable onPress={() => { tap(); onPress(); }} accessibilityRole="button" accessibilityLabel={label} style={({ pressed }) => [s.card, pad && s.pad, style, pressed && { borderColor: C.lineStrong, opacity: 0.85 }]}>
      {inner}
    </Pressable>
  );
}
export const Divider = () => <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: C.lineStrong, alignSelf: "stretch" }} />;
export function Head({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 10 }}>
      <Txt size="h2" weight="semi" accessibilityRole="header" style={{ flex: 1 }}>{title}</Txt>
      {action && onAction && <LinkText label={action} onPress={onAction} />}
    </View>
  );
}
export function Pill({ label, tone = "neutral" }: { label: string; tone?: Tone }) {
  const c = TONES[tone];
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", backgroundColor: c.bg, borderColor: c.line, borderWidth: 1, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 3, maxWidth: "100%" }}>
      {tone !== "neutral" && <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c.fg }} />}
      <Txt size="tiny" weight="medium" color={c.fg} style={{ flexShrink: 1 }}>{label}</Txt>
    </View>
  );
}
export function Note({ children, tone = "neutral", icon, onPress }: { children: ReactNode; tone?: Tone; icon?: IconName; onPress?: () => void }) {
  const c = TONES[tone];
  const body = (
    <>
      <View style={{ paddingTop: 1 }}><Icon name={icon ?? (tone === "good" ? "check" : tone === "neutral" || tone === "info" ? "info" : "alert")} size={17} color={c.fg} /></View>
      <View style={{ flex: 1 }}>{typeof children === "string" ? <Txt size="small" color={tone === "neutral" ? C.muted : c.fg}>{children}</Txt> : children}</View>
      {onPress && <Icon name="chevronRight" size={16} color={c.fg} />}
    </>
  );
  const style: ViewStyle = { flexDirection: "row", gap: 10, backgroundColor: c.bg, borderColor: c.line, borderWidth: 1, borderRadius: R.md, padding: 13 };
  return onPress
    ? <Pressable onPress={() => { tap(); onPress(); }} accessibilityRole="button" style={({ pressed }) => [style, { alignItems: "center", opacity: pressed ? 0.75 : 1 }]}>{body}</Pressable>
    : <View style={style} accessibilityLiveRegion={tone === "bad" ? "assertive" : "none"}>{body}</View>;
}
export function Row({ icon, title, sub, value, onPress, danger, right, last }: { icon?: IconName; title: string; sub?: string; value?: string; onPress?: () => void; danger?: boolean; right?: ReactNode; last?: boolean }) {
  const color = danger ? C.red : C.ink;
  const line = !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.lineStrong };
  const body = (
    <>
      {icon && <View style={s.chip}><Icon name={icon} size={16} color={danger ? C.red : C.muted} /></View>}
      <View style={{ flex: 1, gap: 1 }}>
        <Txt weight="medium" color={color}>{title}</Txt>
        {!!sub && <Muted>{sub}</Muted>}
      </View>
      {!!value && <Muted style={{ maxWidth: "45%", textAlign: "right" }}>{value}</Muted>}
      {right ?? (onPress && !danger ? <Icon name="chevronRight" size={16} color={C.muted} /> : null)}
    </>
  );
  // A row with nothing to press must not be a (disabled) button: a switch inside it would be out of reach for screen readers.
  if (!onPress) return <View style={[s.row, line]}>{body}</View>;
  return (
    <Pressable onPress={() => { tap(); onPress(); }} accessibilityRole="button" accessibilityLabel={[title, value, sub].filter(Boolean).join(", ")} style={({ pressed }) => [s.row, line, pressed && { backgroundColor: C.soft }]}>
      {body}
    </Pressable>
  );
}
export function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ flexDirection: "row", gap: 16, paddingVertical: 9, justifyContent: "space-between" }}>
      <Muted style={{ flexShrink: 0, maxWidth: "42%" }}>{label}</Muted>
      <View style={{ flex: 1, alignItems: "flex-end" }}>{typeof children === "string" ? <Txt size="small" weight="medium" style={{ textAlign: "right" }} selectable>{children}</Txt> : children}</View>
    </View>
  );
}

// ---------- Screens ----------
export function Screen({ children, refresh, refreshing, footer, tab }: { children: ReactNode; refresh?: () => unknown; refreshing?: boolean; footer?: ReactNode; tab?: boolean }) {
  const inset = useSafeAreaInsets();
  const [pulled, setPulled] = useState(false);
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={Platform.OS === "ios" ? (tab ? 0 : inset.top + 44) : 0}>
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{ paddingTop: tab ? inset.top + 14 : 16, paddingHorizontal: 16, paddingBottom: footer || tab ? 28 : inset.bottom + 32, gap: 14, width: "100%", maxWidth: 720, alignSelf: "center" }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        refreshControl={refresh ? <RefreshControl refreshing={pulled && !!refreshing} tintColor={C.accent} colors={[C.onAccent]} onRefresh={async () => { setPulled(true); await refresh(); setPulled(false); }} /> : undefined}
      >
        {children}
      </ScrollView>
      {footer && <View style={{ borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.lineStrong, backgroundColor: C.surface, paddingHorizontal: 16, paddingTop: 12, paddingBottom: inset.bottom + 12 }}><View style={{ width: "100%", maxWidth: 688, alignSelf: "center", gap: 8 }}>{footer}</View></View>}
    </KeyboardAvoidingView>
  );
}
export function Skeleton({ h = 90, style }: { h?: number; style?: StyleProp<ViewStyle> }) {
  const [v] = useState(() => new Animated.Value(0.45));
  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    void AccessibilityInfo.isReduceMotionEnabled().then((calm) => {
      if (calm) return;
      loop = Animated.loop(Animated.sequence([Animated.timing(v, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== "web" }), Animated.timing(v, { toValue: 0.45, duration: 700, useNativeDriver: Platform.OS !== "web" })]));
      loop.start();
    });
    return () => loop?.stop();
  }, [v]);
  return <Animated.View accessible={false} style={[{ height: h, borderRadius: R.xl, backgroundColor: C.surface2, opacity: v }, style]} />;
}
/** Loading, a failure with "Try again", or an old copy with a notice. Renders `children` once there is data. */
export function Loaded<T>({ query, children, rows = 3 }: { query: { data: T | undefined; error: unknown; refetch: () => unknown; isFetching: boolean }; children: (data: T) => ReactNode; rows?: number }) {
  const { m } = useI18n();
  const text = useErrorText();
  if (query.data === undefined)
    return query.error && !query.isFetching ? (
      <Card style={{ alignItems: "center", gap: 14, paddingVertical: 36 }}>
        <Icon name="alert" size={24} color={C.muted} />
        <Txt center color={C.muted}>{text(query.error)}</Txt>
        <Btn small kind="secondary" icon="refresh" label={m("m.retry")} onPress={query.refetch} />
      </Card>
    ) : <>{Array.from({ length: rows }, (_, i) => <Skeleton key={i} h={i ? 90 : 130} />)}</>;
  return (
    <>
      {!!query.error && <Note tone="warn" onPress={() => void query.refetch()}>{query.error instanceof ApiError && query.error.code === "offline" ? m("m.offline") : text(query.error)}</Note>}
      {children(query.data)}
    </>
  );
}
export function Empty({ icon, text, children }: { icon: IconName; text: string; children?: ReactNode }) {
  return (
    <Card style={{ alignItems: "center", gap: 14, paddingVertical: 34 }}>
      <View style={[s.chip, { width: 44, height: 44, borderRadius: 14 }]}><Icon name={icon} size={20} color={C.muted} /></View>
      <Txt center color={C.muted}>{text}</Txt>
      {children}
    </Card>
  );
}

// ---------- Form fields ----------
export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: boolean; children: ReactNode }) {
  return (
    <View style={{ gap: 7 }}>
      <Txt size="small" weight="medium" color={error ? C.red : C.ink}>{label}</Txt>
      {children}
      {!!hint && <Muted size="tiny">{hint}</Muted>}
    </View>
  );
}
export function Input({ label, hint, error, optional, multiline, right, style, ...rest }: TextInputProps & { label?: string; hint?: string; error?: boolean; optional?: boolean; right?: ReactNode; style?: StyleProp<TextStyle> }) {
  const { t } = useI18n();
  const [focus, setFocus] = useState(false);
  const box = (
    <View style={[s.input, multiline && { minHeight: 96, alignItems: "flex-start" }, focus && { borderColor: C.accent }, error && { borderColor: "#f87171" }]}>
      <TextInput
        placeholderTextColor="#666a74"
        accessibilityLabel={label}
        aria-invalid={error}
        {...rest}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        onFocus={(e) => { setFocus(true); rest.onFocus?.(e); }}
        onBlur={(e) => { setFocus(false); rest.onBlur?.(e); }}
        maxFontSizeMultiplier={1.6}
        style={[{ flex: 1, color: C.ink, fontFamily: F.regular, fontSize: 16, paddingVertical: multiline ? 11 : 0, minHeight: 46, minWidth: 0 }, Platform.OS === "web" && ({ outlineStyle: "none" } as unknown as TextStyle), style]}
      />
      {right}
    </View>
  );
  return label ? <Field label={optional ? `${label} ${t("common.optional")}` : label} hint={hint} error={error}>{box}</Field> : box;
}
export function Password({ label, value, onChange, ...rest }: { label: string; value: string; onChange: (v: string) => void } & Omit<TextInputProps, "value" | "onChange">) {
  const { m } = useI18n();
  const [show, setShow] = useState(false);
  return (
    <Input
      {...rest} label={label} value={value} onChangeText={onChange} secureTextEntry={!show} autoCapitalize="none" autoCorrect={false}
      right={<Pressable onPress={() => setShow(!show)} accessibilityRole="button" accessibilityLabel={m(show ? "m.hidePassword" : "m.showPassword")} hitSlop={10} style={{ alignSelf: "center" }}><Icon name={show ? "eyeOff" : "eye"} size={19} color={C.muted} /></Pressable>}
    />
  );
}
export function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const step = (d: 1 | -1, off: boolean) => (
    <Pressable
      disabled={off} onPress={() => { tap(); onChange(value + d); }} accessibilityRole="button" accessibilityLabel={`${label} ${d > 0 ? "+1" : "-1"}`} aria-disabled={off}
      style={({ pressed }) => [s.step, { opacity: off ? 0.35 : pressed ? 0.6 : 1 }]}
    >
      <Txt size="h2" weight="medium">{d > 0 ? "+" : "−"}</Txt>
    </Pressable>
  );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }} accessibilityLabel={`${label}: ${value}`}>
      <Txt weight="medium" style={{ flex: 1 }}>{label}</Txt>
      {step(-1, value <= min)}
      <Txt size="h2" weight="semi" num center style={{ minWidth: 30 }}>{value}</Txt>
      {step(1, value >= max)}
    </View>
  );
}
export function Seg<V extends string>({ options, value, onChange, scroll }: { options: { value: V; label: string; count?: number }[]; value: V; onChange: (v: V) => void; scroll?: boolean }) {
  const items = options.map((o) => {
    const on = o.value === value;
    return (
      <Pressable
        key={o.value} onPress={() => { tap(); onChange(o.value); }} accessibilityRole="tab" aria-selected={on} accessibilityLabel={o.count === undefined ? o.label : `${o.label}, ${o.count}`}
        style={({ pressed }) => [scroll ? s.chipBtn : s.segBtn, on && { backgroundColor: "rgba(255,255,255,0.11)", borderColor: C.lineStrong }, pressed && { opacity: 0.7 }]}
      >
        <Txt size="small" weight={on ? "semi" : "medium"} color={on ? C.ink : C.muted} center maxFontSizeMultiplier={1.3} numberOfLines={scroll ? 1 : 2}>{o.label}{o.count === undefined ? "" : `  ${o.count}`}</Txt>
      </Pressable>
    );
  });
  return scroll
    ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -16, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }} keyboardShouldPersistTaps="handled">{items}</ScrollView>
    : <View style={s.seg} accessibilityRole="tablist">{items}</View>;
}
export function Check({ label, sub, on, onPress, radio }: { label: string; sub?: string; on: boolean; onPress: () => void; radio?: boolean }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} accessibilityRole={radio ? "radio" : "checkbox"} aria-checked={on} accessibilityLabel={sub ? `${label}. ${sub}` : label} style={({ pressed }) => [s.check, on && { borderColor: C.accent, backgroundColor: C.soft }, pressed && { opacity: 0.75 }]}>
      <View style={[{ width: 20, height: 20, borderRadius: radio ? 10 : 6, borderWidth: 1.5, borderColor: on ? C.accent : "#6b6f79", alignItems: "center", justifyContent: "center", marginTop: 1 }, on && { backgroundColor: C.accent }]}>
        {on && <Icon name="check" size={13} color={C.onAccent} stroke={3} />}
      </View>
      <View style={{ flex: 1 }}>
        <Txt weight="medium">{label}</Txt>
        {!!sub && <Muted>{sub}</Muted>}
      </View>
    </Pressable>
  );
}

export function Toggle({ on: active, label, onPress, disabled }: { on: boolean; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} disabled={disabled} accessibilityRole="switch" accessibilityLabel={label} aria-checked={active} aria-disabled={disabled} hitSlop={10} style={{ width: 48, height: 29, borderRadius: 15, padding: 3, backgroundColor: active ? C.accent : "rgba(255,255,255,0.14)", alignItems: active ? "flex-end" : "flex-start", opacity: disabled ? 0.5 : 1 }}>
      <View style={{ width: 23, height: 23, borderRadius: 12, backgroundColor: active ? C.onAccent : "#c3c6cc" }} />
    </Pressable>
  );
}

// ---------- Sheets and lists to choose from ----------
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const inset = useSafeAreaInsets();
  const { t } = useI18n();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView style={{ flex: 1, justifyContent: "flex-end" }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.6)" }]} onPress={onClose} accessibilityLabel={t("common.close")} />
        <View style={s.sheet} accessibilityViewIsModal>
          <View style={{ width: 38, height: 4, borderRadius: 2, backgroundColor: C.lineStrong, alignSelf: "center", marginTop: 9 }} />
          <View style={{ flexDirection: "row", alignItems: "center", paddingLeft: 20, paddingRight: 10, paddingVertical: 6, gap: 8 }}>
            <Txt size="h2" weight="semi" style={{ flex: 1 }} accessibilityRole="header">{title}</Txt>
            <IconBtn name="x" label={t("common.close")} onPress={onClose} color={C.muted} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: inset.bottom + 20, gap: 14 }}>{children}</ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
export type Option<V extends string> = { value: V; label: string; sub?: string; indent?: boolean };
const plain = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export function OptionList<V extends string>({ options, value, onPick, search }: { options: Option<V>[]; value?: V; onPick: (v: V) => void; search?: string }) {
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const found = q ? options.filter((o) => plain(`${o.label} ${o.sub ?? ""}`).includes(plain(q))) : options;
  return (
    <View style={{ gap: 10 }}>
      {options.length > 9 && <Input value={q} onChangeText={setQ} placeholder={search ?? t("find.search")} accessibilityLabel={search ?? t("find.search")} autoCorrect={false} />}
      <View>
        {found.slice(0, 200).map((o, i) => (
          <Pressable key={o.value} onPress={() => { tap(); onPick(o.value); }} accessibilityRole="radio" aria-checked={o.value === value} accessibilityLabel={o.label} style={({ pressed }) => [s.option, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line }, o.indent && { paddingLeft: 18 }, pressed && { opacity: 0.6 }]}>
            <View style={{ flex: 1 }}>
              <Txt weight={o.value === value ? "semi" : "regular"}>{o.label}</Txt>
              {!!o.sub && <Muted>{o.sub}</Muted>}
            </View>
            {o.value === value && <Icon name="check" size={18} color={C.green} />}
          </Pressable>
        ))}
        {!found.length && <Muted center style={{ paddingVertical: 20 }}>{t("switch.none")}</Muted>}
      </View>
    </View>
  );
}
export function Select<V extends string>({ label, hint, value, options, onChange, placeholder, disabled }: { label: string; hint?: string; value: V | ""; options: Option<V>[]; onChange: (v: V) => void; placeholder?: string; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const chosen = options.find((o) => o.value === value);
  return (
    <Field label={label} hint={hint}>
      <Pressable disabled={disabled} onPress={() => { tap(); setOpen(true); }} accessibilityRole="button" accessibilityLabel={`${label}: ${chosen?.label ?? placeholder ?? ""}`} style={({ pressed }) => [s.input, { opacity: disabled ? 0.55 : pressed ? 0.7 : 1 }]}>
        <Txt style={{ flex: 1, paddingVertical: 10, fontSize: 16 }} color={chosen ? C.ink : "#666a74"}>{chosen?.label ?? placeholder ?? ""}</Txt>
        <Icon name="chevronDown" size={16} color={C.muted} />
      </Pressable>
      <Sheet open={open} onClose={() => setOpen(false)} title={label}>
        <OptionList options={options} value={value || undefined} onPick={(v) => { setOpen(false); onChange(v); }} />
      </Sheet>
    </Field>
  );
}
/** A question before something that can't be undone. */
export function Confirm({ open, onClose, title, text, yes, danger, onYes, children }: { open: boolean; onClose: () => void; title: string; text?: string; yes: string; danger?: boolean; onYes: () => Promise<unknown>; children?: ReactNode }) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const errorText = useErrorText();
  const running = useRef(false); // a fast double tap must not confirm or refund twice
  const go = async () => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError("");
    try {
      await onYes();
      buzz("good");
      onClose();
    } catch (e) {
      buzz("bad");
      setError(errorText(e));
    } finally {
      running.current = false;
      setBusy(false);
    }
  };
  return (
    <Sheet open={open} onClose={() => !busy && onClose()} title={title}>
      {!!text && <Txt color={C.muted}>{text}</Txt>}
      {children}
      {!!error && <Note tone="bad">{error}</Note>}
      <Btn label={yes} kind={danger ? "danger" : "primary"} busy={busy} onPress={go} full />
      <Btn label={t("common.cancel")} kind="quiet" onPress={onClose} disabled={busy} full />
    </Sheet>
  );
}

// ---------- Short messages ----------
const ToastCtx = createContext<(text: string, tone?: "good" | "bad") => void>(() => undefined);
export const useToast = () => use(ToastCtx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const inset = useSafeAreaInsets();
  const [msg, setMsg] = useState<{ text: string; tone: "good" | "bad" } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useMemo(() => (text: string, tone: "good" | "bad" = "good") => {
    clearTimeout(timer.current);
    setMsg({ text, tone });
    AccessibilityInfo.announceForAccessibility(text);
    timer.current = setTimeout(() => setMsg(null), tone === "bad" ? 5000 : 2600);
  }, []);
  return (
    <ToastCtx value={show}>
      {children}
      {msg && (
        <Over>
        <View pointerEvents="none" style={{ position: "absolute", left: 16, right: 16, top: inset.top + 8, alignItems: "center" }}>
          <View style={{ flexDirection: "row", gap: 9, alignItems: "center", backgroundColor: "#1a1d26", borderWidth: 1, borderColor: TONES[msg.tone].line, borderRadius: 99, paddingHorizontal: 16, paddingVertical: 11, maxWidth: 480 }}>
            <Icon name={msg.tone === "good" ? "check" : "alert"} size={16} color={TONES[msg.tone].fg} />
            <Txt size="small" weight="medium" style={{ flexShrink: 1 }}>{msg.text}</Txt>
          </View>
        </View>
        </Over>
      )}
    </ToastCtx>
  );
}
export function useTitle(title: string) {
  const nav = useNavigation();
  useEffect(() => { nav.setOptions({ title }); }, [nav, title]);
}

const s = StyleSheet.create({
  btn: { minHeight: 48, borderRadius: R.lg, borderWidth: 1, borderColor: "transparent", paddingHorizontal: 18, paddingVertical: 9, flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center" },
  btnSmall: { minHeight: 36, borderRadius: R.md, paddingHorizontal: 13, paddingVertical: 6, gap: 6 },
  iconBtn: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  dot: { position: "absolute", top: 9, right: 9, width: 9, height: 9, borderRadius: 5, backgroundColor: C.amber, borderWidth: 1.5, borderColor: C.bg },
  card: { borderRadius: R.xl, borderWidth: 1, borderColor: C.line, overflow: "hidden", backgroundColor: C.surface },
  pad: { padding: 18 },
  row: { flexDirection: "row", alignItems: "center", gap: 13, paddingVertical: 13, paddingHorizontal: 16, minHeight: 56 },
  chip: { width: 34, height: 34, borderRadius: 10, backgroundColor: C.soft, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center" },
  input: { minHeight: 48, borderRadius: R.md, borderWidth: 1, borderColor: C.lineStrong, backgroundColor: C.surface2, paddingHorizontal: 13, flexDirection: "row", alignItems: "center", gap: 10 },
  step: { width: 44, height: 44, borderRadius: R.md, borderWidth: 1, borderColor: C.lineStrong, backgroundColor: C.soft, alignItems: "center", justifyContent: "center" },
  seg: { flexDirection: "row", backgroundColor: C.surface2, borderRadius: R.lg, borderWidth: 1, borderColor: C.line, padding: 4, gap: 4 },
  segBtn: { flex: 1, minHeight: 40, borderRadius: R.md, borderWidth: 1, borderColor: "transparent", alignItems: "center", justifyContent: "center", paddingHorizontal: 6 },
  chipBtn: { minHeight: 38, borderRadius: 99, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center", paddingHorizontal: 14 },
  check: { flexDirection: "row", gap: 12, borderWidth: 1, borderColor: C.line, borderRadius: R.md, padding: 13, alignItems: "flex-start", minHeight: 48 },
  option: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 50, paddingVertical: 10 },
  sheet: { backgroundColor: "#0f121b", borderTopLeftRadius: 26, borderTopRightRadius: 26, borderWidth: 1, borderBottomWidth: 0, borderColor: C.lineStrong, maxHeight: "88%", width: "100%", maxWidth: 720, alignSelf: "center" },
});

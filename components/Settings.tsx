"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { PwaState } from "@/game/pwa";
import { applyUpdate, promptInstall, warmOfflineCache } from "@/game/pwa";
import {
  exportProfile,
  importProfile,
  resetProfile,
  setMusicVolume,
  setQuality,
  setSfxVolume,
  type EffectsQuality,
} from "@/game/profile";
import type { Language } from "@/game/types";
import {
  CheckIcon,
  DownloadIcon,
  FullscreenExitIcon,
  FullscreenIcon,
  InfoIcon,
  SettingsIcon,
  SoundOffIcon,
  SoundOnIcon,
  StarIcon,
  UploadIcon,
} from "./icons";
import { MenuFrame, TopBar, type MenuChromeProps } from "./Menus";

type SettingsTab = "audio" | "display" | "app" | "credits";

function Card({
  title,
  desc,
  children,
  accent = "#f2c14e",
}: {
  title: string;
  desc?: string;
  children?: ReactNode;
  accent?: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/30 p-2.5 sm:p-3">
      <p
        className="text-[9px] font-bold uppercase tracking-[0.2em]"
        style={{ color: accent }}
      >
        {title}
      </p>
      {desc && (
        <p className="mt-1 text-[10.5px] leading-snug text-[#f4ead2]/60">{desc}</p>
      )}
      {children && <div className="mt-2">{children}</div>}
    </div>
  );
}

function SwitchRow({
  label,
  desc,
  checked,
  onChange,
}: {
  label: string;
  desc?: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[12px] font-bold text-[#fff3d6]">{label}</p>
        {desc && <p className="text-[10px] leading-snug text-[#f4ead2]/55">{desc}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative h-6 w-11 shrink-0 rounded-full border transition ${
          checked
            ? "border-[#f2c14e]/80 bg-[#f2c14e]/80"
            : "border-white/20 bg-black/50"
        }`}
      >
        <span
          className={`absolute top-0.5 h-[18px] w-[18px] rounded-full bg-[#fff3d6] shadow transition-all ${
            checked ? "left-[22px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

function VolumeRow({
  id,
  label,
  hint,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[12px] font-bold text-[#fff3d6]"
        >
          {label}
        </label>
        <span className="font-condensed text-base leading-none tracking-wider text-[#ffe6a3]">
          {value}%
        </span>
      </div>
      <p className="text-[10px] text-[#f4ead2]/50">{hint}</p>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="settings-range mt-1.5 w-full"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      />
    </div>
  );
}

export function SettingsScreen(
  props: MenuChromeProps & {
    onBack: () => void;
    pwaState: PwaState;
    onTestSfx: () => void;
  },
) {
  const {
    t,
    lang,
    profile,
    onBack,
    pwaState,
    onTestSfx,
    ...chrome
  } = props;

  const [tab, setTab] = useState<SettingsTab>("audio");
  const [notice, setNotice] = useState<string | null>(null);
  const [resetArmed, setResetArmed] = useState(false);
  const noticeTimer = useRef<number | null>(null);
  const resetTimer = useRef<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, []);

  const showNotice = (msg: string, bad = false) => {
    setNotice(msg);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 2800);
    void bad;
  };

  const handleExport = () => {
    try {
      const data = exportProfile();
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `anito-save-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1200);
      onTestSfx();
      showNotice(t("settings.exportDone"));
    } catch {
      showNotice(t("settings.importBad"));
    }
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const res = importProfile(text);
      showNotice(res.ok ? t("settings.importOk") : t("settings.importBad"));
    } catch {
      showNotice(t("settings.importBad"));
    }
  };

  const handleReset = () => {
    if (!resetArmed) {
      setResetArmed(true);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setResetArmed(false), 4500);
      return;
    }
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
    setResetArmed(false);
    resetProfile();
    showNotice(t("settings.resetDone"));
  };

  const tabs: { id: SettingsTab; label: string }[] = [
    { id: "audio", label: t("settings.tabAudio") },
    { id: "display", label: t("settings.tabDisplay") },
    { id: "app", label: t("settings.tabApp") },
    { id: "credits", label: t("settings.tabCredits") },
  ];

  const qualities: { id: EffectsQuality; label: string; desc: string }[] = [
    {
      id: "high",
      label: t("settings.qualityHigh"),
      desc: t("settings.qualityHighDesc"),
    },
    {
      id: "low",
      label: t("settings.qualityLow"),
      desc: t("settings.qualityLowDesc"),
    },
  ];

  const languages: { code: Language; label: string; sub: string }[] = [
    { code: "en", label: "English", sub: "EN" },
    { code: "tl", label: "Tagalog", sub: "TL" },
  ];

  const creditParagraphs: { text: string; icon: "star" | "book" | "tech" }[] = [
    { text: t("credits.creative"), icon: "star" },
    { text: t("credits.folklore"), icon: "book" },
    { text: t("credits.art"), icon: "star" },
    { text: t("credits.audio"), icon: "star" },
    { text: t("credits.fonts"), icon: "book" },
    { text: t("credits.tech"), icon: "tech" },
  ];

  return (
    <MenuFrame bg="/art/title-key.svg">
      <TopBar
        {...chrome}
        t={t}
        lang={lang}
        profile={profile}
        onBack={onBack}
      />

      <div className="flex shrink-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <h1 className="menu-title text-xl sm:text-2xl">{t("settings.title")}</h1>
        <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/85">
          {t("settings.eyebrow")}
        </span>
        <span className="ml-auto hidden max-w-md truncate text-[10px] text-[#f4ead2]/55 lg:block">
          {t("settings.sub")}
        </span>
      </div>

      <div className="mt-2 grid min-h-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-2.5">
        {/* Tab rail */}
        <aside className="pane flex min-h-0 flex-col p-1.5 sm:p-2">
          <div className="flex shrink-0 flex-wrap gap-1 border-b border-white/10 pb-1.5 sm:flex-col sm:border-b-0 sm:pb-0">
            {tabs.map((tb) => (
              <button
                key={tb.id}
                type="button"
                onClick={() => setTab(tb.id)}
                aria-pressed={tab === tb.id}
                className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] font-bold uppercase tracking-[0.13em] transition ${
                  tab === tb.id
                    ? "bg-[#f2c14e] text-[#1a0e03] shadow-[0_0_14px_rgba(242,193,78,0.3)]"
                    : "border border-white/10 bg-black/25 text-[#f4ead2]/65 hover:border-[#f2c14e]/40 hover:text-[#ffe6a3]"
                }`}
              >
                <span>{tb.label}</span>
                <SettingsIcon className="h-3.5 w-3.5 opacity-60" />
              </button>
            ))}
          </div>
          <div className="mt-2 hidden flex-1 flex-col justify-end gap-1.5 sm:flex">
            <p className="rounded-xl border border-white/10 bg-black/30 p-2 text-[9.5px] leading-snug text-[#f4ead2]/50">
              <InfoIcon className="mr-1 inline h-3 w-3 text-[#f2c14e]/70" />
              {t("settings.dataNote")}
            </p>
            {notice && (
              <p
                role="status"
                className="rounded-lg border border-[#8bead8]/40 bg-[#8bead8]/10 px-2 py-1.5 text-[10px] font-semibold text-[#c9fff5]"
              >
                {notice}
              </p>
            )}
          </div>
          {notice && (
            <p
              role="status"
              className="mt-1.5 rounded-lg border border-[#8bead8]/40 bg-[#8bead8]/10 px-2 py-1.5 text-[10px] font-semibold text-[#c9fff5] sm:hidden"
            >
              {notice}
            </p>
          )}
        </aside>

        {/* Content pane */}
        <section className="pane thin-scroll pane-scroll min-h-0 min-w-0 overflow-y-auto p-2 sm:p-2.5">
          {tab === "audio" && (
            <div className="anim-fade-up space-y-2">
              <Card title={t("settings.music")} accent="#8bead8">
                <VolumeRow
                  id="anito-music-volume"
                  label={t("settings.music")}
                  hint={t("settings.musicHint")}
                  value={profile.musicVolume}
                  onChange={(v) => setMusicVolume(v)}
                />
              </Card>
              <Card title={t("settings.sfx")} accent="#ffb066">
                <VolumeRow
                  id="anito-sfx-volume"
                  label={t("settings.sfx")}
                  hint={t("settings.sfxHint")}
                  value={profile.sfxVolume}
                  onChange={(v) => setSfxVolume(v)}
                />
                <button
                  type="button"
                  onClick={onTestSfx}
                  className="btn-xs-ghost mt-2"
                >
                  <SoundOnIcon className="h-3.5 w-3.5" />
                  {t("settings.testSfx")}
                </button>
              </Card>
              <Card title={t("settings.mute")} accent="#ff9b7a">
                <SwitchRow
                  label={t("settings.mute")}
                  desc={profile.muted ? t("settings.mutedHint") : t("settings.sfxHint")}
                  checked={profile.muted}
                  onChange={chrome.onToggleMute}
                />
                <p className="mt-2 flex items-center gap-1.5 text-[10px] text-[#f4ead2]/45">
                  {profile.muted ? (
                    <SoundOffIcon className="h-3.5 w-3.5" />
                  ) : (
                    <SoundOnIcon className="h-3.5 w-3.5" />
                  )}
                  {t("title.language")}: {lang === "en" ? "English" : "Tagalog"}
                </p>
              </Card>
            </div>
          )}

          {tab === "display" && (
            <div className="anim-fade-up space-y-2">
              <Card title={t("settings.language")} accent="#8bead8">
                <div className="grid grid-cols-2 gap-1.5">
                  {languages.map((l) => {
                    const active = lang === l.code;
                    return (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => chrome.onSetLanguage(l.code)}
                        aria-pressed={active}
                        className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition ${
                          active
                            ? "border-[#f2c14e]/80 bg-[#f2c14e]/15"
                            : "border-white/10 bg-black/30 hover:border-[#f2c14e]/45"
                        }`}
                      >
                        <span>
                          <span className="block text-[12px] font-extrabold text-[#fff3d6]">
                            {l.label}
                          </span>
                          <span className="block text-[9px] uppercase tracking-[0.16em] text-[#f4ead2]/45">
                            {l.sub}
                          </span>
                        </span>
                        {active && <CheckIcon className="h-4 w-4 text-[#f2c14e]" />}
                      </button>
                    );
                  })}
                </div>
              </Card>

              <Card title={t("settings.fullscreen")} accent="#c9b6ff">
                <button
                  type="button"
                  onClick={chrome.onToggleFullscreen}
                  className="btn-xs-ghost"
                >
                  {chrome.isFullscreen ? (
                    <FullscreenExitIcon className="h-3.5 w-3.5" />
                  ) : (
                    <FullscreenIcon className="h-3.5 w-3.5" />
                  )}
                  {chrome.isFullscreen
                    ? t("settings.fullscreenOn")
                    : t("settings.fullscreen")}
                </button>
              </Card>

              <Card title={t("settings.quality")} accent="#ffb066">
                <div className="grid grid-cols-2 gap-1.5">
                  {qualities.map((q) => {
                    const active = profile.quality === q.id;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setQuality(q.id)}
                        aria-pressed={active}
                        className={`rounded-lg border p-2 text-left transition ${
                          active
                            ? "border-[#f2c14e]/80 bg-[#f2c14e]/[0.1]"
                            : "border-white/10 bg-black/30 hover:border-[#f2c14e]/45"
                        }`}
                      >
                        <span className="flex items-center justify-between text-[12px] font-extrabold text-[#fff3d6]">
                          {q.label}
                          {active && <CheckIcon className="h-4 w-4 text-[#f2c14e]" />}
                        </span>
                        <span className="mt-0.5 block text-[9.5px] leading-snug text-[#f4ead2]/55">
                          {q.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-[9.5px] text-[#f4ead2]/45">
                  {t("settings.displayNote")}
                </p>
              </Card>
            </div>
          )}

          {tab === "app" && (
            <div className="anim-fade-up space-y-2">
              <Card title={t("settings.appTitle")} desc={t("settings.appDesc")} accent="#8bead8">
                <div className="flex flex-wrap items-center gap-1.5">
                  {pwaState.installed ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8bead8]/45 bg-[#8bead8]/10 px-2.5 py-1 text-[10px] font-semibold text-[#c9fff5]">
                      <CheckIcon className="h-3.5 w-3.5" />
                      {t("settings.installed")}
                    </span>
                  ) : pwaState.canInstall ? (
                    <button
                      type="button"
                      onClick={() => {
                        void promptInstall();
                      }}
                      className="btn-xs-gold"
                    >
                      <DownloadIcon className="h-3.5 w-3.5" />
                      {t("settings.install")}
                    </button>
                  ) : (
                    <span className="text-[10px] leading-snug text-[#f4ead2]/55">
                      {t("settings.installUnavailable")}
                    </span>
                  )}
                  <span
                    className={`ml-auto inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] ${
                      pwaState.offlineReady
                        ? "border-[#8bead8]/40 bg-[#8bead8]/10 text-[#c9fff5]"
                        : "border-white/15 bg-black/30 text-[#f4ead2]/50"
                    }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        pwaState.offlineReady ? "bg-[#8bead8]" : "bg-[#f4ead2]/30"
                      }`}
                    />
                    {pwaState.offlineReady
                      ? t("settings.offlineReady")
                      : t("settings.offlinePending")}
                  </span>
                </div>
                <p className="mt-2 text-[9.5px] leading-snug text-[#f4ead2]/45">
                  {t("settings.offlineNote")}
                </p>

                {pwaState.updateReady && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#f2c14e]/45 bg-[#f2c14e]/[0.1] px-2.5 py-2">
                    <span className="text-[11px] font-semibold text-[#ffe6a3]">
                      {t("settings.updateReady")}
                    </span>
                    <button type="button" onClick={applyUpdate} className="btn-xs-gold">
                      {t("settings.reloadUpdate")}
                    </button>
                  </div>
                )}

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      warmOfflineCache();
                      showNotice(t("settings.cacheWarm"));
                    }}
                    className="btn-xs-ghost"
                  >
                    <DownloadIcon className="h-3.5 w-3.5" />
                    {t("settings.refreshCache")}
                  </button>
                  <span className="inline-flex items-center gap-1.5 text-[9.5px] text-[#f4ead2]/50">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        pwaState.online ? "bg-[#8ff2a5]" : "bg-[#ff9b7a]"
                      }`}
                    />
                    {pwaState.online ? t("settings.online") : t("settings.offline")}
                  </span>
                </div>
              </Card>

              <Card title={t("settings.dataTitle")} desc={t("settings.dataNote")} accent="#f2c14e">
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" onClick={handleExport} className="btn-xs-gold">
                    <DownloadIcon className="h-3.5 w-3.5" />
                    {t("settings.export")}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="btn-xs-ghost"
                  >
                    <UploadIcon className="h-3.5 w-3.5" />
                    {t("settings.import")}
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    aria-label={t("settings.import")}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      void handleImportFile(file).finally(() => {
                        e.target.value = "";
                      });
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleReset}
                    className={`ml-auto rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] transition ${
                      resetArmed
                        ? "border-[#ff7a5c] bg-[#ff7a5c]/20 text-[#ffd0b8]"
                        : "border-[#ff7a5c]/35 bg-black/30 text-[#ff9b7a] hover:border-[#ff7a5c]/70"
                    }`}
                  >
                    {resetArmed ? t("settings.resetConfirm") : t("settings.reset")}
                  </button>
                </div>
                <p className="mt-2 text-[9.5px] leading-snug text-[#f4ead2]/50">
                  {t("settings.resetDesc")} {t("settings.exportDesc")}
                </p>
              </Card>
            </div>
          )}

          {tab === "credits" && (
            <div className="anim-fade-up space-y-2">
              <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.22em] text-[#f2c14e]/85">
                <StarIcon className="h-3.5 w-3.5" />
                {t("settings.creditsTitle")}
              </p>
              <div className="rounded-xl border border-[#f2c14e]/25 bg-[#f2c14e]/[0.06] p-2.5">
                <p className="font-display text-sm font-extrabold text-[#fff3d6]">
                  ANITO: Gabi ng Aswang
                </p>
                <p className="mt-1 text-[10.5px] leading-relaxed text-[#f4ead2]/70">
                  {t("credits.game")}
                </p>
              </div>
              {creditParagraphs.map((sec, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 rounded-xl border border-white/10 bg-black/30 p-2.5"
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-[#f2c14e]/25 bg-black/40 text-[#f2c14e]">
                    {sec.icon === "star" ? (
                      <StarIcon className="h-3.5 w-3.5" />
                    ) : sec.icon === "tech" ? (
                      <SettingsIcon className="h-3.5 w-3.5" />
                    ) : (
                      <InfoIcon className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <p className="text-[10.5px] leading-relaxed text-[#f4ead2]/70">
                    {sec.text}
                  </p>
                </div>
              ))}
              <p className="pb-1 text-center text-[9.5px] text-[#f4ead2]/45">
                {t("credits.copyright")}
              </p>
            </div>
          )}
        </section>
      </div>
    </MenuFrame>
  );
}

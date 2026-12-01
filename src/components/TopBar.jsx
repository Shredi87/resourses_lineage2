import React from "react";
import { ChevronDown, FileJson, Pencil, Upload } from "lucide-react";
import { chronicles } from "../items";
import { languages, themes } from "../i18n";
import { addServerProfileOption } from "../market-utils";
import { rulesets } from "../rulesets";

export function TopBar({
  activeServerProfile,
  chronicleId,
  exportDataOnly,
  fileInputRef,
  handleServerProfileChange,
  importData,
  language,
  profileMenuOpen,
  profileSelectRef,
  renameActiveProfile,
  rulesetId,
  serverProfiles,
  setChronicleId,
  setLanguage,
  setProfileMenuOpen,
  setRulesetId,
  setTheme,
  t,
  theme
}) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">Lineage 2</p>
        <h1>{t("appTitle")}</h1>
      </div>
      <div className="topbar-actions">
        <label className="select-label">
          {t("serverProfile")}
          <span className="profile-select-wrap" ref={profileSelectRef}>
            <button type="button" className="profile-select-button" onClick={() => setProfileMenuOpen((current) => !current)}>
              <span>{activeServerProfile.name}</span>
              <ChevronDown size={15} />
            </button>
            <button type="button" className="profile-rename-button" onClick={renameActiveProfile} title={t("renameProfile")}>
              <Pencil size={15} />
            </button>
            {profileMenuOpen ? (
              <div className="profile-select-menu">
                {serverProfiles.map((profile) => (
                  <button
                    key={profile.id}
                    type="button"
                    className={profile.id === activeServerProfile.id ? "active" : ""}
                    onClick={() => handleServerProfileChange(profile.id)}
                  >
                    {profile.name}
                  </button>
                ))}
                <button type="button" onClick={() => handleServerProfileChange(addServerProfileOption)}>
                  {t("addServerProfile")}
                </button>
              </div>
            ) : null}
          </span>
        </label>
        <label className="select-label compact-control">
          {t("ruleset")}
          <select value={rulesetId} onChange={(event) => setRulesetId(event.target.value)}>
            {rulesets.map((ruleset) => (
              <option key={ruleset.id} value={ruleset.id}>
                {t(ruleset.nameKey)}
              </option>
            ))}
          </select>
        </label>
        <label className="select-label">
          {t("chronicle")}
          <select value={chronicleId} onChange={(event) => setChronicleId(event.target.value)}>
            {chronicles.map((chronicle) => (
              <option key={chronicle.id} value={chronicle.id}>
                {chronicle.name}
              </option>
            ))}
          </select>
        </label>
        <label className="select-label compact-control">
          {t("theme")}
          <select value={theme} onChange={(event) => setTheme(event.target.value)}>
            {themes.map((themeOption) => (
              <option key={themeOption.id} value={themeOption.id}>
                {t(themeOption.nameKey)}
              </option>
            ))}
          </select>
        </label>
        <label className="select-label compact-control">
          {t("language")}
          <select value={language} onChange={(event) => setLanguage(event.target.value)}>
            {languages.map((languageOption) => (
              <option key={languageOption.id} value={languageOption.id}>
                {languageOption.name}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={exportDataOnly} title={t("exportDataTitle")}>
          <FileJson size={18} /> {t("exportData")}
        </button>
        <button type="button" onClick={() => fileInputRef.current?.click()} title={t("importTitle")}>
          <Upload size={18} /> {t("import")}
        </button>
        <input ref={fileInputRef} className="hidden-input" type="file" accept="application/json" onChange={importData} />
      </div>
    </header>
  );
}

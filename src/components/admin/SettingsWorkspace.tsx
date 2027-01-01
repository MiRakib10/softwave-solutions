"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Save, ShieldCheck } from "lucide-react";

export interface SiteSettingsRow {
  company_name: string;
  availability_badge: string;
  working_hours_label: string;
  email: string;
  phone: string;
  whatsapp_number: string;
  whatsapp_template: string;
  show_whatsapp_widget: boolean;
  show_live_chat_widget: boolean;
  chat_offline_message: string;
  bdt_per_usd_rate: number;
  social_links: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
  };
}

export interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  role: string;
  is_active: boolean;
}

export function SettingsWorkspace({
  initialSettings,
  users,
  isOwner,
}: {
  initialSettings: SiteSettingsRow;
  users: AdminUserRow[];
  isOwner: boolean;
}) {
  const [companyName, setCompanyName] = useState(initialSettings.company_name);
  const [availabilityBadge, setAvailabilityBadge] = useState(initialSettings.availability_badge);
  const [workingHoursLabel, setWorkingHoursLabel] = useState(initialSettings.working_hours_label);
  const [email, setEmail] = useState(initialSettings.email);
  const [phone, setPhone] = useState(initialSettings.phone);
  const [whatsappNumber, setWhatsappNumber] = useState(initialSettings.whatsapp_number);
  const [bdtRate, setBdtRate] = useState(String(initialSettings.bdt_per_usd_rate));
  const [facebookUrl, setFacebookUrl] = useState(initialSettings.social_links?.facebook || "");
  const [instagramUrl, setInstagramUrl] = useState(initialSettings.social_links?.instagram || "");
  const [linkedinUrl, setLinkedinUrl] = useState(initialSettings.social_links?.linkedin || "");
  const [showWhatsapp, setShowWhatsapp] = useState(Boolean(initialSettings.show_whatsapp_widget));
  const [showLiveChat, setShowLiveChat] = useState(Boolean(initialSettings.show_live_chat_widget));
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setSavedMsg(null);
    try {
      const res = await fetch("/api/admin/settings/site", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          companyName: companyName.trim(),
          availabilityBadge: availabilityBadge.trim(),
          workingHoursLabel: workingHoursLabel.trim(),
          email: email.trim(),
          phone: phone.trim(),
          whatsappNumber: whatsappNumber.trim(),
          bdtPerUsdRate: Number(bdtRate) || 120,
          showWhatsappWidget: showWhatsapp,
          showLiveChatWidget: showLiveChat,
          socialLinks: {
            facebook: facebookUrl.trim(),
            instagram: instagramUrl.trim(),
            linkedin: linkedinUrl.trim(),
          },
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(json?.error?.message || "Could not save settings.");
        return;
      }
      setSavedMsg("Settings saved & synced live across Softwave Solutions!");
      window.setTimeout(() => setSavedMsg(null), 3500);
    } catch {
      setErrorMsg("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-[11px] tracking-[0.2em] text-[#18E0C0] uppercase">
          // Configuration
        </span>
        <h1 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
          Company &amp; Workspace Settings
        </h1>
        <p className="mt-1 text-xs text-muted">
          Updates immediately propagate to the public navbar, hero availability badge, footer, and
          widgets.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="surface-card space-y-5 rounded-2xl p-6 lg:col-span-8"
        >
          <h2 className="border-b border-subtle pb-3 font-display text-lg font-bold">
            Global Brand &amp; Contact Profile
          </h2>

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
              {errorMsg}
            </div>
          )}
          {savedMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-[#18E0C0]/40 bg-[#18E0C0]/10 px-4 py-2.5 text-xs text-[#18E0C0]">
              <CheckCircle2 className="h-4 w-4" /> {savedMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                Company Name
              </label>
              <input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                Hero Availability Pill
              </label>
              <input
                value={availabilityBadge}
                onChange={(e) => setAvailabilityBadge(e.target.value)}
                className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                Contact Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                Phone Number
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                WhatsApp Number
              </label>
              <input
                value={whatsappNumber}
                onChange={(e) => setWhatsappNumber(e.target.value)}
                className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                Working Hours
              </label>
              <input
                value={workingHoursLabel}
                onChange={(e) => setWorkingHoursLabel(e.target.value)}
                className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                BDT / USD Rate
              </label>
              <input
                type="number"
                value={bdtRate}
                onChange={(e) => setBdtRate(e.target.value)}
                className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-subtle pt-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                Facebook URL
              </label>
              <input
                type="url"
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
                placeholder="https://facebook.com/..."
                className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                Instagram URL
              </label>
              <input
                type="url"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://instagram.com/..."
                className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[11px] text-muted uppercase">
                LinkedIn URL
              </label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/company/..."
                className="w-full rounded-xl border border-subtle bg-black/30 px-3.5 py-2.5 text-sm text-white focus:border-[#18E0C0] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={showWhatsapp}
                onChange={(e) => setShowWhatsapp(e.target.checked)}
                className="h-4 w-4 accent-[#18E0C0]"
              />
              <span>Show WhatsApp Free Consultation Button</span>
            </label>
          </div>

          <div className="flex justify-end border-t border-subtle pt-4">
            <button
              type="submit"
              disabled={saving}
              className="btn-accent inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Save Settings
            </button>
          </div>
        </form>

        {isOwner && (
          <section className="surface-card rounded-2xl p-6 lg:col-span-4">
            <div className="flex items-center gap-2 border-b border-subtle pb-3">
              <ShieldCheck className="h-4 w-4 text-[#18E0C0]" />
              <h2 className="font-display text-lg font-bold">Admin Accounts</h2>
            </div>
            <ul className="mt-4 space-y-3">
              {users.map((u) => (
                <li
                  key={u.id}
                  className="rounded-xl border border-subtle bg-black/25 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white">{u.name}</span>
                    <span className="rounded-full border border-[#18E0C0]/35 bg-[#18E0C0]/10 px-2 py-0.5 font-mono text-[10px] font-bold text-[#18E0C0]">
                      {u.role}
                    </span>
                  </div>
                  <p className="mt-1 truncate font-mono text-[11px] text-muted">{u.email}</p>
                  <p className="mt-1 font-mono text-[10px] text-emerald-400">
                    ● {u.is_active ? "Active" : "Suspended"}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

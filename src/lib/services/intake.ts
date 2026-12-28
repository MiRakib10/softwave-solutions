import mongoose from "mongoose";
import { Lead, LeadActivity, SiteSettings } from "@/lib/db/models";
import { isDuplicateKeyError } from "@/lib/db/mongoose";
import { generateReferenceCode } from "@/lib/security/tokens";
import type { Currency, EngagementModel } from "@/lib/db/constants";

export function normalizeBudget(params: {
  currency: Currency;
  budgetMin?: number;
  budgetMax?: number;
  bdtPerUsdRate: number;
}): {
  currency: Currency;
  budgetMinOriginal?: number;
  budgetMaxOriginal?: number;
  fxRateUsed?: number;
  budgetMinUsd?: number;
  budgetMaxUsd?: number;
} {
  if (params.budgetMin === undefined || params.budgetMax === undefined) {
    return { currency: params.currency };
  }
  if (params.currency === "BDT") {
    return {
      currency: "BDT",
      budgetMinOriginal: params.budgetMin,
      budgetMaxOriginal: params.budgetMax,
      fxRateUsed: params.bdtPerUsdRate,
      budgetMinUsd: Math.round(params.budgetMin / params.bdtPerUsdRate),
      budgetMaxUsd: Math.round(params.budgetMax / params.bdtPerUsdRate),
    };
  }
  return {
    currency: "USD",
    budgetMinOriginal: params.budgetMin,
    budgetMaxOriginal: params.budgetMax,
    budgetMinUsd: params.budgetMin,
    budgetMaxUsd: params.budgetMax,
  };
}

export async function getGlobalFxAndSettings() {
  const settings = await SiteSettings.findById("global").lean<{
    bdtPerUsdRate?: number;
    calcomEventSlug?: string;
    adminAlertEmails?: string[];
  }>();
  return {
    bdtPerUsdRate: settings?.bdtPerUsdRate ?? 120,
    calcomEventSlug:
      settings?.calcomEventSlug ?? process.env.NEXT_PUBLIC_CALCOM_LINK ?? "softwave-solution/discovery-call",
    adminAlertEmails:
      settings?.adminAlertEmails?.length
        ? settings.adminAlertEmails
        : [process.env.ADMIN_ALERT_EMAIL || "hello@softwavesolution.com"],
  };
}

export async function createLeadFromIntake(input: {
  source: "WEBSITE" | "MANUAL";
  name: string;
  email: string;
  projectBrief: string;
  serviceId?: string;
  engagementModel?: EngagementModel;
  company?: string;
  phone?: string;
  currency: Currency;
  budgetMin?: number;
  budgetMax?: number;
  clientTimezone?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
  authorId?: string;
}) {
  const { bdtPerUsdRate } = await getGlobalFxAndSettings();
  const budget = normalizeBudget({
    currency: input.currency,
    budgetMin: input.budgetMin,
    budgetMax: input.budgetMax,
    bdtPerUsdRate,
  });

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const lead = await mongoose.connection.transaction(async (session) => {
        const [doc] = await Lead.create(
          [
            {
              referenceCode: generateReferenceCode(),
              source: input.source,
              needsReview: false,
              ...(input.serviceId ? { serviceId: input.serviceId } : {}),
              engagementModel: input.engagementModel ?? "UNSURE",
              name: input.name,
              email: input.email.toLowerCase().trim(),
              ...(input.phone ? { phone: input.phone } : {}),
              ...(input.company ? { company: input.company } : {}),
              ...budget,
              projectBrief: input.projectBrief,
              stage: "NEW",
              ...(input.clientTimezone ? { clientTimezone: input.clientTimezone } : {}),
              ...(input.utmSource ? { utmSource: input.utmSource } : {}),
              ...(input.utmMedium ? { utmMedium: input.utmMedium } : {}),
              ...(input.utmCampaign ? { utmCampaign: input.utmCampaign } : {}),
              ...(input.referrer ? { referrer: input.referrer } : {}),
              ...(input.source === "WEBSITE" ? { consentAt: new Date() } : {}),
            },
          ],
          { session }
        );

        await LeadActivity.create(
          [
            {
              leadId: doc._id,
              ...(input.authorId ? { authorId: input.authorId } : {}),
              type: "NOTE",
              body:
                input.source === "WEBSITE"
                  ? "Lead created via website intake"
                  : "Lead created manually by admin",
            },
          ],
          { session }
        );
        return doc;
      });
      return lead;
    } catch (err) {
      if (isDuplicateKeyError(err, "referenceCode")) continue;
      throw err;
    }
  }

  throw new Error("Could not allocate a unique reference code");
}

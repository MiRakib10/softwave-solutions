import { revalidatePath, revalidateTag } from "next/cache";

export function revalidateSiteSettings(): void {
  revalidateTag("site-settings");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/book");
}

export function revalidateServices(slug?: string, oldSlug?: string): void {
  revalidateTag("services");
  if (slug) revalidateTag(`service:${slug}`);
  if (oldSlug && oldSlug !== slug) revalidateTag(`service:${oldSlug}`);
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/sitemap.xml");
}

export function revalidateCaseStudies(slug?: string, oldSlug?: string): void {
  revalidateTag("case-studies");
  if (slug) revalidateTag(`case-study:${slug}`);
  if (oldSlug && oldSlug !== slug) revalidateTag(`case-study:${oldSlug}`);
  revalidatePath("/");
  revalidatePath("/work");
  revalidatePath("/sitemap.xml");
}

export function revalidateCareers(): void {
  revalidateTag("careers");
  revalidatePath("/careers");
  revalidatePath("/sitemap.xml");
}

export function revalidateTeam(): void {
  revalidateTag("team");
  revalidatePath("/about");
  revalidatePath("/sitemap.xml");
}

export function revalidateIndustries(): void {
  revalidateTag("industries");
  revalidatePath("/");
}

export function revalidateFaqs(): void {
  revalidateTag("faqs");
  revalidatePath("/");
}

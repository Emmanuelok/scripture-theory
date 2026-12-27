import { PageHero } from "@/components/ui/Tile";
import AccessibilityPanel from "@/components/AccessibilityPanel";

export const metadata = {
  title: "Accessibility — ScriptureID",
  description: "Change the text size, font, contrast, motion and link underlines.",
};

export default function AccessibilityPage() {
  return (
    <section className="page mx-auto max-w-2xl px-5">
      <PageHero
        title="Accessibility"
        intro="Change the text size, the reading voice, the motion and the contrast here."
      />

      <div className="mt-10">
        <AccessibilityPanel />
      </div>
    </section>
  );
}

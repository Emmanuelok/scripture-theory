import { PageHero } from "@/components/ui/Tile";
import AccessibilityPanel from "@/components/AccessibilityPanel";

export const metadata = {
  title: "Accessibility — ScriptureID",
  description:
    "Adjust the platform so it is comfortable for you to read, with settings for text size, a dyslexia-friendly font, high contrast, reduced motion, and always-visible link underlines.",
};

export default function AccessibilityPage() {
  return (
    <section className="page mx-auto max-w-2xl px-5">
      <PageHero
        eyebrow="Accessibility"
        title="Make the platform work for you"
        intro={
          <>
            The gospel is for everyone, so adjust the platform until it suits your eyes and your device. These settings
            are saved on this device only.
          </>
        }
      />

      <div className="mt-10">
        <AccessibilityPanel />
      </div>
    </section>
  );
}

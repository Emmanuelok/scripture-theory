import AccessibilityPanel from "@/components/AccessibilityPanel";

export const metadata = {
  title: "Accessibility — Scripture Theory",
  description:
    "Adjust the platform so it is comfortable for you to read, with settings for text size, a dyslexia-friendly font, high contrast, reduced motion, and always-visible link underlines.",
};

export default function AccessibilityPage() {
  return (
    <section className="mx-auto max-w-2xl px-5 pt-12 pb-24">
      <span className="text-xs uppercase tracking-widest text-flame-700">Accessibility</span>
      <h1 className="font-serif text-4xl md:text-5xl mt-2 text-ink-900 leading-tight">
        Make the platform work for you
      </h1>
      <p className="mt-4 text-ink-700 max-w-2xl leading-relaxed">
        The gospel is for everyone, so adjust the platform until it suits your eyes and your
        device. These settings are saved on this device only.
      </p>
      <div className="mt-10">
        <AccessibilityPanel />
      </div>
    </section>
  );
}

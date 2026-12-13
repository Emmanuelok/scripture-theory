import GospelView from "@/components/GospelView";

export const metadata = {
  title: "The Gospel — Scripture Theory",
  description:
    "The ONE Gospel of Jesus Christ — clearly and kindly told in seven languages: English, Español, Português, Français, Kiswahili, हिन्दी, العربية.",
};

export default function GospelPage() {
  // GospelView lays itself out edge to edge: the story's surfaces change as it goes.
  return <GospelView />;
}

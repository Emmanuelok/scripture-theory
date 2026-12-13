import GospelView from "@/components/GospelView";

export const metadata = {
  title: "The Gospel — Scripture Theory",
  description:
    "The one Gospel of Jesus Christ, told clearly and kindly in seven languages: English, Español, Português, Français, Kiswahili, हिन्दी, العربية.",
};

export default function GospelPage() {
  // GospelView lays itself out edge to edge: the story's surfaces change as it goes.
  return <GospelView />;
}

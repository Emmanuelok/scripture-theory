import { CARD_COLOURS, CARD_TEMPLATES, type CardColour, type CardTemplate } from "@/lib/card/options";

/** The six designs, drawn small with the verse's own window, so you choose by looking. */
export function DesignPicker({
  glass,
  colour,
  value,
  onChange,
}: {
  glass: string;
  colour: CardColour;
  value: CardTemplate;
  onChange: (t: CardTemplate) => void;
}) {
  const ground = CARD_COLOURS.find((c) => c.id === colour)!.swatch;
  return (
    <div role="group" aria-label="Design" className="grid grid-cols-3 gap-2">
      {CARD_TEMPLATES.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          aria-pressed={value === t.id}
          className={`border-2 p-1.5 text-left transition-colors ${
            value === t.id ? "border-[rgb(var(--gold))] bg-[rgb(13_11_10)] text-white" : "border-ink-200 bg-card text-ink-900 hover:border-ink-900"
          }`}
        >
          <Mini id={t.id} glass={glass} ground={ground} />
          <span className="mt-1.5 block px-0.5 text-[15px] leading-tight">{t.label}</span>
        </button>
      ))}
    </div>
  );
}

function Mini({ id, glass, ground }: { id: CardTemplate; glass: string; ground: string }) {
  const dark = ground !== "#fbf8f2" && ground !== "#f3dfa6";
  const ink = dark ? "#ffffff" : "#1c1714";
  const lines = (w = "w-3/5") => (
    <span className="flex w-full flex-col items-center gap-[3px]">
      <span className={`h-[3px] ${w}`} style={{ background: ink }} />
      <span className="h-[3px] w-2/5" style={{ background: ink }} />
    </span>
  );
  // eslint-disable-next-line @next/next/no-img-element
  const img = (cls: string) => <img src={`/glass/${glass}.svg`} alt="" className={cls} />;
  return (
    <span aria-hidden className="relative flex aspect-square w-full flex-col items-center overflow-hidden" style={{ background: ground }}>
      {id === "minimal" && (
        <>
          {img("arch mt-[8%] w-[42%]")}
          <span className="mt-[8%] w-full">{lines()}</span>
        </>
      )}
      {id === "classic" && (
        <>
          <span className="block h-2/5 w-full overflow-hidden border-b-2 border-[#0d0b0a]">{img("h-full w-full object-cover")}</span>
          <span className="mt-[14%] w-full">{lines()}</span>
        </>
      )}
      {id === "sunrise" && (
        <span className="arch absolute inset-x-[7%] bottom-0 top-[8%] overflow-hidden">
          {img("absolute inset-0 h-full w-full object-cover")}
          <span className="arch absolute inset-x-[10%] bottom-0 top-[10%] grid place-items-center border-2 border-b-0 border-[#0d0b0a] bg-[#fbf8f2]">
            <span className="flex w-full flex-col items-center gap-[3px]">
              <span className="h-[3px] w-3/5 bg-[#1c1714]" />
              <span className="h-[3px] w-2/5 bg-[#1c1714]" />
            </span>
          </span>
        </span>
      )}
      {id === "aurora" && (
        <>
          {img("absolute inset-0 h-full w-full object-cover")}
          <span className="absolute inset-x-[12%] inset-y-[22%] grid place-items-center border-2 border-[#0d0b0a]" style={{ background: ground }}>
            {lines()}
          </span>
        </>
      )}
      {id === "banner" && (
        <>
          <span className="flex h-[34%] w-full items-end p-[6%]" style={{ background: dark ? "#ffc53a" : ground === "#fbf8f2" ? "#1c3aa8" : "#8a2a10" }}>
            <span className="h-[7px] w-3/5" style={{ background: dark ? "#1c1714" : "#ffffff" }} />
          </span>
          <span className="block h-[12%] w-full overflow-hidden">{img("h-full w-full object-cover")}</span>
          <span className="mt-[14%] w-full">{lines()}</span>
        </>
      )}
      {id === "quiet" && <span className="my-auto w-full">{lines()}</span>}
    </span>
  );
}

export function ColourPicker({ value, onChange }: { value: CardColour; onChange: (c: CardColour) => void }) {
  return (
    <div role="group" aria-label="Colour" className="flex flex-wrap gap-2">
      {CARD_COLOURS.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onChange(c.id)}
          aria-pressed={value === c.id}
          aria-label={c.label}
          title={c.label}
          className={`h-11 w-11 border-2 border-[rgb(13_11_10)] ${value === c.id ? "outline outline-[3px] outline-offset-2 outline-[rgb(var(--gold))]" : ""}`}
          style={{ background: c.swatch }}
        />
      ))}
    </div>
  );
}

/** Windows that suit the passage. */
export function WindowPicker({ windows, value, onChange }: { windows: string[]; value: string; onChange: (w: string) => void }) {
  return (
    <div role="group" aria-label="Window" className="flex flex-wrap gap-2">
      {windows.map((w, i) => (
        <button
          key={w}
          type="button"
          onClick={() => onChange(w)}
          aria-pressed={value === w}
          aria-label={`Window ${i + 1}: ${w.replace(/-/g, " ")}`}
          className={`w-14 ${value === w ? "outline outline-[3px] outline-offset-2 outline-[rgb(var(--gold))]" : "opacity-80 hover:opacity-100"}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/glass/${w}.svg`} alt="" className="arch w-full" loading="lazy" />
        </button>
      ))}
    </div>
  );
}

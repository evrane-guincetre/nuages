// Nuages flous qui dérivent derrière les pages
const BRUMES = [
  { l: "-10%", t: "8%", w: "60vw", d: "70s" },
  { l: "55%", t: "22%", w: "55vw", d: "85s" },
  { l: "10%", t: "55%", w: "70vw", d: "95s" },
  { l: "60%", t: "75%", w: "50vw", d: "80s" },
];

export default function FondBrume() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-[1] overflow-hidden" aria-hidden>
      {BRUMES.map((b, i) => (
        <div
          key={i}
          className="brume"
          style={{
            left: b.l,
            top: b.t,
            width: b.w,
            height: `calc(${b.w} * 0.45)`,
            ["--duree" as string]: b.d,
          }}
        />
      ))}
    </div>
  );
}

// The sample pieces for the landing page demo.
//
// The pictures are found with import.meta.glob instead of one import per file.
// Why: the PNG files are not in git, so a fresh clone does not have them.
// A normal import of a missing file stops the whole build; with glob a missing
// picture is simply skipped and the rest of the site still builds.
const images = import.meta.glob("../assets/*.png", { eager: true, import: "default" })

// builds [{ id: "top1", name: "Top 01", src }, ...] and skips pictures that are missing
const samplePieces = (prefix, label, count) =>
  Array.from({ length: count }, (_, i) => {
    const number = i + 1
    const src = images[`../assets/${prefix}${number}.png`]
    if (!src) return null
    return { id: `${prefix}${number}`, name: `${label} ${String(number).padStart(2, "0")}`, src }
  }).filter(Boolean)

export const TOPS = samplePieces("top", "Top", 7)
export const BOTTOMS = samplePieces("bottom", "Bottom", 6)
export const SHOES = samplePieces("shoes", "Shoes", 6)

export const PieceSvg = ({ piece }) => {
  if (!piece) return null
  return (
    <img
      src={piece.src}
      alt={piece.name}
      className="demo-img"
      loading="eager"
      draggable="false"
    />
  )
}

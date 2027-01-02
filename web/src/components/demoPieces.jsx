// The sample pieces for the landing page demo.
//
// The pictures are found with import.meta.glob instead of one import per file.
// Vite puts every picture in the build with a hash in its name, and a missing
// picture is simply skipped instead of stopping the whole build.
const images = import.meta.glob("../assets/landing/*.webp", { eager: true, import: "default" })

// real size of every picture in px: the browser keeps the space free before it has loaded.
// (made for a box of 196 x 180 px on a sharp 2x screen, so at most 392 x 360)
const SIZES = {
  bottom1: [255, 360],
  bottom2: [229, 360],
  bottom3: [240, 360],
  bottom4: [270, 360],
  bottom5: [270, 360],
  bottom6: [270, 360],
  shoes1: [288, 360],
  shoes2: [270, 360],
  shoes3: [270, 360],
  shoes4: [202, 360],
  shoes5: [282, 360],
  shoes6: [240, 360],
  top1: [270, 360],
  top2: [240, 360],
  top3: [245, 360],
  top4: [322, 360],
  top5: [270, 360],
  top6: [257, 360],
  top7: [270, 360],
}

// builds [{ id: "top1", name: "Top 01", src, width, height }, ...] and skips missing pictures
const samplePieces = (prefix, label, count) =>
  Array.from({ length: count }, (_, i) => {
    const number = i + 1
    const id = `${prefix}${number}`
    const src = images[`../assets/landing/${id}.webp`]
    if (!src) return null
    const [width, height] = SIZES[id]
    return { id, name: `${label} ${String(number).padStart(2, "0")}`, src, width, height }
  }).filter(Boolean)

export const TOPS = samplePieces("top", "Top", 7)
export const BOTTOMS = samplePieces("bottom", "Bottom", 6)
export const SHOES = samplePieces("shoes", "Shoes", 6)

// eager = for the first screen. Everything further down loads when the visitor gets close to it
export const PieceSvg = ({ piece, eager = false }) => {
  if (!piece) return null
  return (
    <img
      src={piece.src}
      alt={piece.name}
      width={piece.width}
      height={piece.height}
      className="demo-img"
      loading={eager ? "eager" : "lazy"}
      decoding={eager ? "auto" : "async"}
      draggable="false"
    />
  )
}

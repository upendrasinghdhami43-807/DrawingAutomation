import { SHEET } from "@/lib/lesson/geometry";

/** The whole sheet as standalone SVG, without the instruments. */
function serialize(board: SVGSVGElement, width: string, height: string) {
  const copy = board.cloneNode(true) as SVGSVGElement;
  copy.querySelectorAll("[data-tool]").forEach((node) => node.remove());
  copy.setAttribute("viewBox", `0 0 ${SHEET.width} ${SHEET.height}`);
  copy.setAttribute("width", width);
  copy.setAttribute("height", height);
  copy.removeAttribute("class");
  return new XMLSerializer().serializeToString(copy);
}

function download(blob: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function saveSvg(board: SVGSVGElement, name: string) {
  const source = serialize(board, `${SHEET.width}mm`, `${SHEET.height}mm`);
  download(new Blob([source], { type: "image/svg+xml" }), `${name}.svg`);
}

export function savePng(board: SVGSVGElement, name: string) {
  const [width, height] = [SHEET.width * 6, SHEET.height * 6];
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")?.drawImage(image, 0, 0, width, height);
    canvas.toBlob((blob) => blob && download(blob, `${name}.png`));
  };
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialize(board, String(width), String(height)))}`;
}

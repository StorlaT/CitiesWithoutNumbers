export function getNormalizedArtworkPoint(imageRect, clientX, clientY) {
  if (clientX < imageRect.left || clientX > imageRect.right || clientY < imageRect.top || clientY > imageRect.bottom) {
    return null;
  }

  return {
    x: (clientX - imageRect.left) / imageRect.width,
    y: (clientY - imageRect.top) / imageRect.height
  };
}

export class HotspotDebugMode {
  constructor(root, image, coordinateOutput) {
    this.root = root;
    this.image = image;
    this.coordinateOutput = coordinateOutput;
    this.enabled = new URLSearchParams(window.location.search).get('debug') === 'true';
  }

  enable() {
    if (!this.enabled) return;

    this.root.classList.add('room--debug');
    this.coordinateOutput.hidden = false;

    this.image.addEventListener('pointermove', (event) => {
      const point = this.getNormalizedPoint(event);
      if (!point) return;
      this.coordinateOutput.textContent = `Pointer: x=${point.x.toFixed(4)}, y=${point.y.toFixed(4)} — Click to copy coordinates`;
    });

    this.image.addEventListener('click', (event) => {
      const point = this.getNormalizedPoint(event);
      if (!point) return;
      const text = `x=${point.x.toFixed(4)}, y=${point.y.toFixed(4)}, width=0.1000, height=0.1000`;
      this.coordinateOutput.textContent = text;

      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
    });
  }

  getNormalizedPoint(event) {
    return getNormalizedArtworkPoint(this.image.getBoundingClientRect(), event.clientX, event.clientY);
  }
}

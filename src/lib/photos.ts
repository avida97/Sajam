// Fotografija se iscrta na platnu kao JPEG: ispravlja okrenute slike sa telefona (EXIF),
// smanjuje velike fotografije i pretvara formate koje skladište ne prima (npr. HEIC).
export async function toJpeg(blob: Blob, opts: { rotate?: boolean; maxSide?: number } = {}): Promise<Blob | null> {
  const bmp = await createImageBitmap(blob, { imageOrientation: "from-image" });
  const scale = Math.min(1, (opts.maxSide ?? 4000) / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = opts.rotate ? h : w;
  canvas.height = opts.rotate ? w : h;
  const ctx = canvas.getContext("2d")!;
  if (opts.rotate) {
    ctx.translate(canvas.width, 0);
    ctx.rotate(Math.PI / 2);
  }
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  return new Promise((res) => canvas.toBlob(res, "image/jpeg", 0.9));
}

// Fotografije sa telefona idu u privremeni folder <korisnik>/telefon/<kod>/<redni broj>.jpg,
// odakle ih forma na računaru preuzima i briše.
export const phonePhotoPath = (uid: string, code: string, n: number) => `${uid}/telefon/${code}/${n}.jpg`;

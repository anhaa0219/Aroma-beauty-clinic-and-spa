// Browser-only: any photo from a phone or computer → a small JPEG, plus whether its background is white
const MAX_SIDE = 1200;

export async function shrinkPhoto(file) {
  const bitmap = await createImageBitmap(file); // throws when the browser can't read the format
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff'; // transparent PNGs get a white background
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  // Product shot: all four corners are (almost) white
  const size = Math.max(1, Math.round(Math.min(canvas.width, canvas.height) * 0.04));
  const cutout = [[0, 0], [canvas.width - size, 0], [0, canvas.height - size], [canvas.width - size, canvas.height - size]].every(([x, y]) => {
    const { data } = ctx.getImageData(x, y, size, size);
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) sum += Math.min(data[i], data[i + 1], data[i + 2]);
    return sum / (data.length / 4) > 244;
  });

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
  if (!blob) throw new Error('Could not encode the photo');
  return { blob, cutout };
}

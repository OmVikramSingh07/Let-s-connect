/**
 * Resize and center-crop an image File to a lightweight 256x256 JPEG data URL
 * so profile avatars store cleanly without bloated payloads.
 */
export function resizeAvatarFile(file, size = 256) {
  return processImageFile(file, (img, canvas, ctx) => {
    canvas.width = size;
    canvas.height = size;
    const minSide = Math.min(img.width, img.height);
    const sx = (img.width - minSide) / 2;
    const sy = (img.height - minSide) / 2;
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
    return canvas.toDataURL('image/jpeg', 0.85);
  });
}

/**
 * Resize a destination photo while preserving aspect ratio (max width 960px)
 * so user-uploaded place photos stay crisp and lightweight.
 */
export function resizePlacePhotoFile(file, maxWidth = 960) {
  return processImageFile(file, (img, canvas, ctx) => {
    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.82);
  });
}

function processImageFile(file, drawFn) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Please choose an image file (JPG, PNG, or WebP).'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        resolve(drawFn(img, canvas, ctx));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

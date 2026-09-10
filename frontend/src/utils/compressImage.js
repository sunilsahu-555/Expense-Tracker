/**
 * Compresses an image file in the browser before upload.
 *
 * Why this exists: phone camera photos are often 2-5MB, but our
 * backend only accepts images up to ~800KB (a limit set by our
 * hosting provider's request size cap). Instead of asking users to
 * manually resize their photos, we shrink the image ourselves using
 * the browser's built-in <canvas> element.
 *
 * How it works, step by step:
 * 1. Load the selected file into an <img> element in memory.
 * 2. Draw that image onto a <canvas>, scaled down to a max width/height.
 * 3. Export the canvas back out as a compressed JPEG (base64 string).
 * 4. Keep reducing quality in a loop until the result is under our
 *    target size, or we've tried enough times.
 */
export const compressImage = (file, maxSizeKB = 700) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      const img = new Image();

      img.onload = () => {
        // Step 1: scale the image down if it's larger than 800px wide/tall.
        // Profile pictures don't need to be huge — this alone cuts most
        // phone photos down dramatically before we even compress them.
        const MAX_DIMENSION = 800;
        let { width, height } = img;

        if (width > height && width > MAX_DIMENSION) {
          height = (height * MAX_DIMENSION) / width;
          width = MAX_DIMENSION;
        } else if (height > MAX_DIMENSION) {
          width = (width * MAX_DIMENSION) / height;
          height = MAX_DIMENSION;
        }

        // Step 2: draw the resized image onto a canvas
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        // Step 3: export as JPEG, lowering quality until it's small enough
        let quality = 0.8;
        let result = canvas.toDataURL("image/jpeg", quality);

        // Rough size check: base64 string length * 0.75 ≈ actual byte size
        const getSizeKB = (dataUrl) => (dataUrl.length * 0.75) / 1024;

        let attempts = 0;
        while (getSizeKB(result) > maxSizeKB && attempts < 6) {
          quality -= 0.1;
          result = canvas.toDataURL("image/jpeg", quality);
          attempts++;
        }

        resolve(result);
      };

      img.onerror = () => reject(new Error("Could not load image"));
      img.src = event.target.result;
    };

    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
};

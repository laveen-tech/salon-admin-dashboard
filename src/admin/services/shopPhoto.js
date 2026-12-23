export const MAX_SHOP_IMAGES = 5;
export const MAX_SHOP_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_SHOP_IMAGE_DIMENSION = 1600;
const JPEG_QUALITY = 0.85;
const SHOP_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function fitShopPhoto(width, height) {
  const scale = Math.min(1, MAX_SHOP_IMAGE_DIMENSION / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export function validateShopPhotoCount(documents, incomingCount, replacesProfile = false) {
  const current = documents.filter(doc =>
    doc.status !== 'inactive' &&
    (doc.document_type === 'shop_gallery_image' ||
      (!replacesProfile && doc.document_type === 'shop_profile_image'))
  ).length;
  if (incomingCount < 1 || current + incomingCount > MAX_SHOP_IMAGES) {
    throw new Error(`Maximum ${MAX_SHOP_IMAGES} shop images allowed.`);
  }
}

export async function compressShopPhoto(file) {
  if (!SHOP_PHOTO_TYPES.includes(file.type)) {
    throw new Error('Choose a JPEG, PNG or WebP shop photo.');
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { width, height } = fitShopPhoto(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not prepare shop photo.');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(value => value ? resolve(value) : reject(new Error('Could not compress shop photo.')), 'image/jpeg', JPEG_QUALITY);
    });
    const unchangedDimensions = width === image.naturalWidth && height === image.naturalHeight;
    const result = unchangedDimensions && blob.size >= file.size
      ? file
      : new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
    if (result.size > MAX_SHOP_IMAGE_BYTES) throw new Error('Each shop photo must be 5 MB or smaller.');
    return result;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function locationMessage(error) {
  const reason = error?.code === 1 || error?.name === 'SecurityError'
    ? 'Location is blocked. Allow location in your browser or device settings, then try again.'
    : error?.code === 3 ? 'Location timed out. Try again with a stronger signal.'
    : 'Location is unavailable. Check that location services are on and try again.';
  return `${reason} You can also enter your city and continue.`;
}

export function locate(service) {
  return new Promise((resolve, reject) => {
    if (!service) return reject(new Error('Unavailable'));
    service.getCurrentPosition(({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }), reject, { timeout: 12000 });
  });
}

export async function uploadChange(upload, file, key) {
  const result = await upload({ file });
  const url = result?.file_url;
  if (!url) throw new Error('Missing file');
  return form => {
    if (key === 'food_images') return { ...form, food_images: [...form.food_images, url] };
    if (key === 'kitchen_check_photo') return { ...form, [key]: url, kitchen_check_time: new Date().toISOString() };
    return { ...form, [key]: url };
  };
}
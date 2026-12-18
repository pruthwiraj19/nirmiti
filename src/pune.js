export function isPuneArea(town, pin, places) {
  return String(town || '').trim().toLowerCase() === 'pune' || places.some(([, district, code]) => district === 'Pune' && String(code) === String(pin))
}

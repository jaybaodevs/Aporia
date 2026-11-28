export function formatCitationLocator(locator) {
  return locator.replace(/§§/g, 'sections ').replace(/§(?=\d)/g, 'section ');
}

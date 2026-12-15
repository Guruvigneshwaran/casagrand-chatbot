export const projectsFor = (city, projectsByCity = {}) => projectsByCity[city] || [];

export function matchesSpecification(project, specification) {
  if (specification === 'All properties') return true;
  if (specification === 'Villas') return project.types.includes('Villa');
  if (specification === 'Apartments' || specification === 'Flats') {
    return project.types.some(type => type.endsWith('BHK'));
  }
  return project.types.includes(specification);
}

export function formatPrice(value) {
  return value >= 100 ? `₹${(value / 100).toFixed(2).replace(/\.00$/, '')} Cr*` : `₹${value} L*`;
}

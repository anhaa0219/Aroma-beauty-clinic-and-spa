// Stock photos (Unsplash) until the salon has its own. To replace one, put the file in /public and write its path here.
const unsplash = (id) => `https://images.unsplash.com/photo-${id}?q=80&w=1400&auto=format&fit=crop`;

export const PHOTOS = {
  hero: unsplash('1544161515-4ab6ce6db874'),
  body: unsplash('1519823551278-64ac92734fb1'),
  facial: unsplash('1570172619644-dfd03ed5d881'),
  hair: unsplash('1522337360788-8b13dee7a37e'),
  clinic: unsplash('1552693673-1bf958298935'),
  gift: unsplash('1540555700478-4be289fbecef'),
};

// A row of mood pictures on the "about" page. Swap in the salon's own photos here first.
export const GALLERY = ['1620733723572-11c53f73a416', '1544161515-4ab6ce6db874', '1507652313519-d4e9174996dd', '1610402601271-5b4bd5b3eba4', '1573461160327-b450ce3d8e7f', '1600334089648-b0d9d3028eb2'].map(unsplash);

// Treatments of one kind take turns with these, so the pages don't all look the same
const MORE = {
  'Body Spa': [PHOTOS.body, PHOTOS.hero, unsplash('1610402601271-5b4bd5b3eba4'), unsplash('1600334089648-b0d9d3028eb2'), unsplash('1600334129128-685c5582fd35')],
};
export const servicePhoto = ({ id, category }) => {
  const list = MORE[category] || [categoryPhoto(category)];
  return list[(Number(String(id).replace(/\D/g, '')) || 0) % list.length];
};

const BY_CATEGORY = { 'Body Spa': PHOTOS.body, Facial: PHOTOS.facial, Hair: PHOTOS.hair };
export const categoryPhoto = (category) => BY_CATEGORY[category] || PHOTOS.clinic;

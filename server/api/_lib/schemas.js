export const reservationSpec = {
  guestName: { type: 'string', min: 2, max: 120, required: true },
  guestPhone: { type: 'phone', required: true },
  guestEmail: { type: 'email', max: 200 },
  reservationDate: { type: 'date', required: true },
  reservationTime: { type: 'time', required: true },
  partySize: { type: 'int', min: 1, max: 60, required: true },
  zone: { type: 'string', min: 2, max: 80, required: true },
  notes: { type: 'string', max: 1000 }
};

export const photoshootSpec = {
  sessionType: { type: 'string', min: 2, max: 120, required: true },
  shootDate: { type: 'date', required: true },
  shootTime: { type: 'time', required: true },
  location: { type: 'string', min: 2, max: 120, required: true },
  headcount: { type: 'int', min: 1, max: 60, required: true },
  leadName: { type: 'string', min: 2, max: 120, required: true },
  leadPhone: { type: 'phone', required: true },
  leadEmail: { type: 'email', max: 200 },
  rate: { type: 'int', min: 0, max: 500000, required: true },
  notes: { type: 'string', max: 1000 }
};

export const eventSpec = {
  eventType: { type: 'string', min: 2, max: 80, required: true },
  isCustom: { type: 'bool' },
  customTitle: { type: 'string', max: 160 },
  customDetails: { type: 'string', max: 2000 },
  eventDate: { type: 'date', required: true },
  sessionSlot: { type: 'string', min: 2, max: 80, required: true },
  guestCount: { type: 'int', min: 1, max: 1000, required: true },
  organizerName: { type: 'string', min: 2, max: 120, required: true },
  organizerPhone: { type: 'phone', required: true },
  organizerEmail: { type: 'email', max: 200 },
  notes: { type: 'string', max: 2000 }
};

export const contactSpec = {
  name: { type: 'string', min: 2, max: 120, required: true },
  email: { type: 'email', max: 200, required: true },
  subject: { type: 'string', min: 2, max: 200, required: true },
  message: { type: 'string', min: 10, max: 4000, required: true }
};

export const newsletterSpec = {
  email: { type: 'email', max: 200, required: true }
};

export const menuItemSpec = {
  name: { type: 'string', min: 2, max: 120, required: true },
  category: { type: 'string', min: 2, max: 80, required: true },
  description: { type: 'string', max: 600 },
  price: { type: 'int', min: 0, max: 500000, required: true },
  image: { type: 'string', max: 300 },
  available: { type: 'bool' }
};

export const plantProductSpec = {
  name: { type: 'string', min: 2, max: 120, required: true },
  category: { type: 'string', min: 2, max: 80, required: true },
  description: { type: 'string', max: 600 },
  price: { type: 'int', min: 0, max: 500000, required: true },
  size: { type: 'string', max: 80 },
  care: { type: 'string', max: 120 },
  stock: { type: 'int', min: 0, max: 10000 },
  image: { type: 'string', max: 300 },
  available: { type: 'bool' }
};

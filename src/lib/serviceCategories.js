// Treatment categories: shared by the menu pages, the booking page and the admin
export const SERVICE_CATEGORIES = [
  { key: 'Body Spa', label: 'Биеийн спа', hint: 'Массаж, спа багц', title: '🌿 Биеийн Спа (Body Spa)', page: 'spa' },
  { key: 'Facial', label: 'Нүүрний арчилгаа', hint: 'Чийгшүүлэх, залуужуулах', title: '✨ Нүүрний Арчилгаа (Facial)', page: 'spa' },
  { key: 'Hair', label: 'Үс, хуйх', hint: 'Гүн цэвэрлэгээ', title: '💆‍♀️ Үсний Эмчилгээ (Hair)', page: 'spa' },
  { key: 'Mesotherapy', label: 'Мезотерапи', hint: 'Арьс нөхөн сэргээх', title: '💉 Мезотерапи (Mesotherapy)', page: 'clinic' },
  { key: 'Botox', label: 'Ботокс', hint: 'Үрчлээ, V-Line', title: '✨ Ботокс (Botox)', page: 'clinic' },
  { key: 'Threads', label: 'Утсан лифтинг', hint: 'Хацар, хүзүү', title: '🧵 Утас (Threads)', page: 'clinic' },
  { key: 'Filler', label: 'Филлер', hint: 'Омог дүүргэх', title: '💧 Филлер (Filler)', page: 'clinic' },
  { key: 'Peeling', label: 'Пилинг', hint: 'Гуужуулах эмчилгээ', title: '🧖‍♀️ Пилинг (Peeling)', page: 'clinic' },
];

export const isClinicCategory = (key) => SERVICE_CATEGORIES.find((c) => c.key === key)?.page === 'clinic';

/** Paid and booked on the site. Clinic treatments, and those without a fixed price, are booked by phone. */
export const isBookedOnline = (service) => service.price > 0 && !isClinicCategory(service.category);

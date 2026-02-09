export interface DefaultCategory {
  name: string;
  nameEn: string;
  description?: string;
  icon: string;
  color: string;
  patterns: string[]; // Regex patterns for auto-categorization
}

export const defaultCategories: DefaultCategory[] = [
  {
    name: 'מזון וסופרמרקט',
    nameEn: 'Groceries',
    description: 'סופרמרקטים, מכולות ומזון',
    icon: 'shopping-cart',
    color: '#10b981',
    patterns: [
      'שופרסל',
      'רמי לוי',
      'יינות ביתן',
      'חצי חינם',
      'מגא?',
      'טיב טעם',
      'ויקטורי',
      'אושר עד',
      'סופר',
      'supermarket',
      'grocery'
    ]
  },
  {
    name: 'מסעדות ובתי קפה',
    nameEn: 'Restaurants & Cafes',
    description: 'מסעדות, בתי קפה ואוכל מוכן',
    icon: 'utensils',
    color: '#f59e0b',
    patterns: [
      'מסעדה',
      'מסעדת',
      'קפה',
      'פיצה',
      'בורגר',
      'סושי',
      'מקדונלד',
      'בורגר קינג',
      'דומינו',
      'ארומה',
      'קפה קפה',
      'גרג',
      'restaurant',
      'cafe',
      'pizza',
      'burger',
      'sushi',
      'mcdonalds',
      'domino'
    ]
  },
  {
    name: 'תחבורה',
    nameEn: 'Transportation',
    description: 'דלק, תחבורה ציבורית וחניה',
    icon: 'car',
    color: '#3b82f6',
    patterns: [
      'דלק',
      'תדלוק',
      'פז',
      'סונול',
      'דור אלון',
      'חניון',
      'חניה',
      'רב קו',
      'רכבת',
      'אוטובוס',
      'מונית',
      'גט טקסי',
      'fuel',
      'gas',
      'parking',
      'taxi',
      'train',
      'bus'
    ]
  },
  {
    name: 'בריאות ותרופות',
    nameEn: 'Health & Pharmacy',
    description: 'תרופות, רופאים וטיפולים רפואיים',
    icon: 'heart',
    color: '#ef4444',
    patterns: [
      'סופר פארם',
      'ניו פארם',
      'בי אנד בי',
      'ביתר',
      'מכבי',
      'כללית',
      'מאוחדת',
      'לאומית',
      'בית חולים',
      'קופת חולים',
      'רופא',
      'pharmacy',
      'doctor',
      'hospital',
      'clinic',
      'health'
    ]
  },
  {
    name: 'קניות ואופנה',
    nameEn: 'Shopping & Fashion',
    description: 'ביגוד, נעליים ואביזרים',
    icon: 'shopping-bag',
    color: '#8b5cf6',
    patterns: [
      'זארה',
      'H&M',
      'פול אנד בר',
      'מנגו',
      'קסטרו',
      'פוקס',
      'גולף',
      'טרמינל X',
      'מרכז קניות',
      'קניון',
      'zara',
      'fashion',
      'clothing',
      'shoes',
      'mall'
    ]
  },
  {
    name: 'בידור',
    nameEn: 'Entertainment',
    description: 'קולנוע, תיאטרון ואירועים',
    icon: 'film',
    color: '#ec4899',
    patterns: [
      'קולנוע',
      'תיאטרון',
      'הופעה',
      'סינמה',
      'נטפליקס',
      'ספוטיפיי',
      'cinema',
      'theater',
      'netflix',
      'spotify',
      'youtube',
      'entertainment'
    ]
  },
  {
    name: 'חשבונות ושירותים',
    nameEn: 'Bills & Utilities',
    description: 'חשמל, מים, ארנונה, טלפון ואינטרנט',
    icon: 'file-text',
    color: '#6366f1',
    patterns: [
      'חברת החשמל',
      'מקורות',
      'עיריי',
      'ארנונה',
      'פלאפון',
      'סלקום',
      'הוט',
      'בזק',
      'פרטנר',
      'electric',
      'water',
      'municipality',
      'internet',
      'phone',
      'utilities'
    ]
  },
  {
    name: 'חינוך',
    nameEn: 'Education',
    description: 'לימודים, קורסים וספרים',
    icon: 'book',
    color: '#14b8a6',
    patterns: [
      'ספרים',
      'צומת ספרים',
      'סטימצקי',
      'אוניברסיטה',
      'קורס',
      'לימוד',
      'books',
      'university',
      'course',
      'education',
      'study'
    ]
  },
  {
    name: 'ספורט וכושר',
    nameEn: 'Sports & Fitness',
    description: 'חדר כושר, ציוד ספורט ופעילות גופנית',
    icon: 'activity',
    color: '#f97316',
    patterns: [
      'חדר כושר',
      'כושר',
      'הולמס פלייס',
      'גו אקטיב',
      'gym',
      'fitness',
      'sport',
      'workout'
    ]
  },
  {
    name: 'ביטוח',
    nameEn: 'Insurance',
    description: 'ביטוחי בריאות, רכב וחיים',
    icon: 'shield',
    color: '#06b6d4',
    patterns: [
      'ביטוח',
      'הראל',
      'מגדל',
      'כלל',
      'מנורה',
      'insurance'
    ]
  },
  {
    name: 'בית וגינה',
    nameEn: 'Home & Garden',
    description: 'ריהוט, כלי בית וגינה',
    icon: 'home',
    color: '#84cc16',
    patterns: [
      'איקאה',
      'אייס',
      'פולירם',
      'כלי בית',
      'רהיטים',
      'ikea',
      'furniture',
      'home',
      'garden'
    ]
  },
  {
    name: 'טכנולוגיה ואלקטרוניקה',
    nameEn: 'Technology & Electronics',
    description: 'מחשבים, סמארטפונים וציוד אלקטרוני',
    icon: 'smartphone',
    color: '#a855f7',
    patterns: [
      'KSP',
      'idigital',
      'אי דיגיטל',
      'bug',
      'באג',
      'אפל',
      'סמסונג',
      'apple',
      'samsung',
      'electronics',
      'computer',
      'phone'
    ]
  },
  {
    name: 'יופי וטיפוח',
    nameEn: 'Beauty & Personal Care',
    description: 'קוסמטיקה, תספורת וטיפולי יופי',
    icon: 'scissors',
    color: '#f472b6',
    patterns: [
      'מספרה',
      'עיצוב שיער',
      'קוסמטיקה',
      'מניקור',
      'פדיקור',
      'barber',
      'salon',
      'cosmetics',
      'beauty',
      'makeup'
    ]
  },
  {
    name: 'נסיעות ותיירות',
    nameEn: 'Travel & Tourism',
    description: 'טיסות, מלונות וחופשות',
    icon: 'plane',
    color: '#0ea5e9',
    patterns: [
      'אל על',
      'booking',
      'airbnb',
      'מלון',
      'טיסה',
      'flight',
      'hotel',
      'travel',
      'vacation'
    ]
  },
  {
    name: 'אחר',
    nameEn: 'Other',
    description: 'הוצאות שונות',
    icon: 'more-horizontal',
    color: '#64748b',
    patterns: []
  }
];

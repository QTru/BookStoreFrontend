import type { BookSummary, Category, FacetOption, FormatType } from '@/types/catalogue.types';

// Temporary data until the backend exposes a catalogue endpoint.

export const MOCK_CATEGORIES: Category[] = [
  { id: 1, name: 'Literature', slug: 'literature', parentId: null },
  { id: 2, name: 'Novels', slug: 'novels', parentId: 1 },
  { id: 3, name: 'Short stories', slug: 'short-stories', parentId: 1 },
  { id: 4, name: 'Poetry', slug: 'poetry', parentId: 1 },
  { id: 5, name: 'Business', slug: 'business', parentId: null },
  { id: 6, name: 'Management', slug: 'management', parentId: 5 },
  { id: 7, name: 'Personal finance', slug: 'personal-finance', parentId: 5 },
  { id: 8, name: 'Self-help', slug: 'self-help', parentId: null },
  { id: 9, name: 'Children', slug: 'children', parentId: null },
  { id: 10, name: 'Picture books', slug: 'picture-books', parentId: 9 },
  { id: 11, name: 'Comics', slug: 'comics', parentId: 9 },
  { id: 12, name: 'Science', slug: 'science', parentId: null },
  { id: 13, name: 'History', slug: 'history', parentId: null },
];

export const MOCK_PUBLISHERS: FacetOption[] = [
  { id: 1, name: 'NXB Trẻ' },
  { id: 2, name: 'NXB Kim Đồng' },
  { id: 3, name: 'NXB Tổng hợp TP.HCM' },
  { id: 4, name: 'Nhã Nam' },
  { id: 5, name: 'Alpha Books' },
  { id: 6, name: 'First News' },
  { id: 7, name: 'Penguin' },
];

export const MOCK_AUTHORS: FacetOption[] = [
  { id: 1, name: 'Nguyễn Nhật Ánh' },
  { id: 2, name: 'Dale Carnegie' },
  { id: 3, name: 'Paulo Coelho' },
  { id: 4, name: 'Haruki Murakami' },
  { id: 5, name: 'Yuval Noah Harari' },
  { id: 6, name: 'Tô Hoài' },
  { id: 7, name: 'Nam Cao' },
  { id: 8, name: 'Xuân Quỳnh' },
  { id: 9, name: 'James Clear' },
  { id: 10, name: 'Morgan Housel' },
  { id: 11, name: 'Peter Drucker' },
  { id: 12, name: 'Fujiko F. Fujio' },
  { id: 13, name: 'Stephen Hawking' },
  { id: 14, name: 'Antoine de Saint-Exupéry' },
  { id: 15, name: 'George Orwell' },
];

// [title, categoryId, authorIds, language]
const TITLES: [string, number, number[], string][] = [
  ['Mắt Biếc', 2, [1], 'vi'],
  ['Tôi Thấy Hoa Vàng Trên Cỏ Xanh', 2, [1], 'vi'],
  ['Cho Tôi Xin Một Vé Đi Tuổi Thơ', 2, [1], 'vi'],
  ['Đắc Nhân Tâm', 8, [2], 'vi'],
  ['Quẳng Gánh Lo Đi Và Vui Sống', 8, [2], 'vi'],
  ['Nhà Giả Kim', 2, [3], 'vi'],
  ['The Alchemist', 2, [3], 'en'],
  ['Rừng Na Uy', 2, [4], 'vi'],
  ['Kafka on the Shore', 2, [4], 'en'],
  ['Sapiens: Lược Sử Loài Người', 13, [5], 'vi'],
  ['Homo Deus', 13, [5], 'en'],
  ['21 Bài Học Cho Thế Kỷ 21', 13, [5], 'vi'],
  ['Dế Mèn Phiêu Lưu Ký', 10, [6], 'vi'],
  ['Chí Phèo', 3, [7], 'vi'],
  ['Lão Hạc', 3, [7], 'vi'],
  ['Thơ Xuân Quỳnh', 4, [8], 'vi'],
  ['Atomic Habits', 8, [9], 'en'],
  ['Thay Đổi Tí Hon, Hiệu Quả Bất Ngờ', 8, [9], 'vi'],
  ['Tâm Lý Học Về Tiền', 7, [10], 'vi'],
  ['The Psychology of Money', 7, [10], 'en'],
  ['The Effective Executive', 6, [11], 'en'],
  ['Quản Trị Trong Thời Khủng Hoảng', 6, [11], 'vi'],
  ['Doraemon - Tập 1', 11, [12], 'vi'],
  ['Doraemon - Tập 2', 11, [12], 'vi'],
  ['Doraemon - Tập 3', 11, [12], 'vi'],
  ['Lược Sử Thời Gian', 12, [13], 'vi'],
  ['A Brief History of Time', 12, [13], 'en'],
  ['Hoàng Tử Bé', 10, [14], 'vi'],
  ['The Little Prince', 10, [14], 'en'],
  ['1984', 2, [15], 'en'],
  ['Trại Súc Vật', 2, [15], 'vi'],
  ['Kính Vạn Hoa - Tập 1', 2, [1], 'vi'],
  ['Ngồi Khóc Trên Cây', 2, [1], 'vi'],
  ['Cây Chuối Non Đi Giày Xanh', 2, [1], 'vi'],
  ['Vợ Chồng A Phủ', 3, [6], 'vi'],
  ['Đời Thừa', 3, [7], 'vi'],
  ['Sóng', 4, [8], 'vi'],
  ['Kafka Bên Bờ Biển', 2, [4], 'vi'],
  ['Biên Niên Ký Chim Vặn Dây Cót', 2, [4], 'vi'],
  ['Veronika Quyết Chết', 2, [3], 'vi'],
  ['Brida', 2, [3], 'en'],
  ['Nghệ Thuật Nói Trước Công Chúng', 8, [2], 'vi'],
  ['Same as Ever', 7, [10], 'en'],
  ['Management Challenges for the 21st Century', 6, [11], 'en'],
  ['Vũ Trụ Trong Vỏ Hạt Dẻ', 12, [13], 'vi'],
  ['Thế Giới Phẳng', 5, [5, 10], 'vi'],
  ['Nhà Lãnh Đạo Không Chức Danh', 6, [11, 9], 'vi'],
  ['Doraemon Truyện Dài - Nobita và Lâu Đài Dưới Đáy Biển', 11, [12], 'vi'],
  ['Truyện Tranh Lịch Sử Việt Nam', 11, [6], 'vi'],
  ['Những Ngày Thơ Ấu', 3, [6, 7], 'vi'],
  ['Animal Farm', 2, [15], 'en'],
  ['Cà Phê Cùng Tony', 8, [9, 2], 'vi'],
  ['Dạy Con Làm Giàu', 7, [10], 'vi'],
  ['Lịch Sử Thế Giới Cho Trẻ Em', 13, [5], 'vi'],
  ['Khoa Học Vui Cho Bé', 12, [13, 12], 'vi'],
  ['Tuyển Tập Thơ Tình Việt Nam', 4, [8], 'vi'],
  ['Mỗi Ngày Một Thói Quen', 8, [9], 'vi'],
  ['Tư Duy Nhanh Và Chậm', 5, [10, 5], 'vi'],
  ['Hai Số Phận', 2, [3, 15], 'vi'],
  ['Đất Rừng Phương Nam', 2, [6], 'vi'],
];

const FORMAT_SETS: FormatType[][] = [
  ['PAPERBACK'],
  ['PAPERBACK', 'EBOOK'],
  ['PAPERBACK', 'HARDCOVER'],
  ['EBOOK'],
  ['PAPERBACK', 'HARDCOVER', 'EBOOK'],
  ['HARDCOVER'],
  ['PAPERBACK', 'AUDIOBOOK'],
];

// Small deterministic generator so the mock data is the same on every reload.
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function slugify(text: string) {
  return text
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const authorName = new Map(MOCK_AUTHORS.map((a) => [a.id, a.name]));

export const MOCK_BOOKS: BookSummary[] = TITLES.map(([title, categoryId, authorIds, language], index) => {
  const random = seeded(index + 7);
  const coverPrice = Math.round((50 + random() * 350) / 5) * 5000;
  const discount = random() < 0.55 ? [0.1, 0.15, 0.2, 0.25, 0.3][Math.floor(random() * 5)] : 0;
  const salePrice = Math.round((coverPrice * (1 - discount)) / 1000) * 1000;
  const formats = FORMAT_SETS[Math.floor(random() * FORMAT_SETS.length)];
  const reviewCount = random() < 0.15 ? 0 : Math.floor(random() * 400);
  const createdAt = new Date(Date.UTC(2025, 0, 1) + Math.floor(random() * 680) * 86_400_000);

  return {
    id: index + 1,
    title,
    slug: slugify(title),
    coverImageUrl: null,
    authors: authorIds.map((id) => authorName.get(id) ?? ''),
    authorIds,
    publisherIds: [1 + Math.floor(random() * MOCK_PUBLISHERS.length)],
    categoryId,
    language,
    minSalePrice: salePrice,
    minCoverPrice: coverPrice,
    hasPriceRange: formats.length > 1,
    formats,
    avgRating: reviewCount === 0 ? 0 : Math.round((3 + random() * 2) * 10) / 10,
    reviewCount,
    // E-books never run out of stock.
    inStock: formats.includes('EBOOK') || random() > 0.15,
    createdAt: createdAt.toISOString(),
  };
});

let BOARD_SIZE = "9x10";
let ROWS = 10;
let COLS = 9;
let ROW_LETTERS = Array.of("A", "B", "C", "D", "E", "F", "G", "H", "I", "J");

function setBoardDimensions(sizeKey) {
  BOARD_SIZE = sizeKey === "21x21" ? "21x21" : "9x10";
  if (BOARD_SIZE === "21x21") {
    ROWS = 21;
    COLS = 21;
    ROW_LETTERS = Array.of(
      "A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
      "K",
      "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U"
    );
  } else {
    ROWS = 10;
    COLS = 9;
    ROW_LETTERS = Array.of("A", "B", "C", "D", "E", "F", "G", "H", "I", "J");
  }
}

const DIRS_ORTHO = Array.of(
  Array.of(-1, 0),
  Array.of(1, 0),
  Array.of(0, -1),
  Array.of(0, 1)
);

const DIRS_DIAG = Array.of(
  Array.of(-1, -1),
  Array.of(-1, 1),
  Array.of(1, -1),
  Array.of(1, 1)
);

const DIRS_ALL = DIRS_ORTHO.concat(DIRS_DIAG);

const KNIGHT_OFFSETS = Array.of(
  Array.of(-2, -1),
  Array.of(-2, 1),
  Array.of(-1, -2),
  Array.of(-1, 2),
  Array.of(1, -2),
  Array.of(1, 2),
  Array.of(2, -1),
  Array.of(2, 1)
);

const JANGGI_ELEPHANT_OFFSETS = Array.of(
  Array.of(-3, -2),
  Array.of(-3, 2),
  Array.of(-2, -3),
  Array.of(-2, 3),
  Array.of(2, -3),
  Array.of(2, 3),
  Array.of(3, -2),
  Array.of(3, 2)
);

const PAWN_COLS_9 = Array.of(1, 3, 5, 7, 9);
const PAWN_COLS_21 = Array.of(1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21);
const CANNON_COLS_21 = Array.of(2, 10, 12, 20);
const CITADEL_COLS_21 = Array.of(1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21);
const ROYAL_STEPS = Array.of(1, 2);
const ELEPHANT_STEPS = Array.of(2, 4);

const THEME_ACCENT = {
  red: "#9e1b1b",
  blue: "#164e78",
  gold: "#b45309",
  purple: "#6b21a8",
  gray: "#374151",
  orange: "#c2410c"
};

const SCRIPT_LABELS = {
  nom: "Chữ Nôm",
  han: "Chữ Hán",
  mongol: "Mông Cổ cổ",
  manchu: "Mãn Châu",
  korean: "Triều Tiên",
  cham: "Chăm Cổ",
  tibetan: "Chữ Tạng"
};

function makeHeroPortrait(name, title, glyph, bgTop, bgBot, accent) {
  const svg =
    '<svg xmlns="http://w3.org" viewBox="0 0 240 540">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0%" stop-color="' + bgTop + '"/>' +
    '<stop offset="100%" stop-color="' + bgBot + '"/>' +
    '</linearGradient></defs>' +
    '<rect width="240" height="540" fill="url(#g)"/>' +
    '<rect x="10" y="10" width="220" height="520" rx="10" fill="none" stroke="' + accent + '" stroke-width="3" opacity="0.75"/>' +
    '<rect x="18" y="18" width="204" height="504" rx="6" fill="none" stroke="' + accent + '" stroke-width="1" stroke-dasharray="6 4" opacity="0.55"/>' +
    '<circle cx="120" cy="185" r="78" fill="' + accent + '" opacity="0.14"/>' +
    '<circle cx="120" cy="185" r="64" fill="none" stroke="' + accent + '" stroke-width="2.5" opacity="0.65"/>' +
    '<text x="120" y="212" text-anchor="middle" font-family="Noto Serif TC, Songti SC, serif" font-size="68" font-weight="700" fill="' + accent + '">' + glyph + '</text>' +
    '<line x1="55" y1="305" x2="185" y2="305" stroke="' + accent + '" stroke-width="1.5" opacity="0.5"/>' +
    '<text x="120" y="352" text-anchor="middle" font-family="Georgia, serif" font-size="19" font-weight="700" fill="#2b1b0e">' + name + '</text>' +
    '<text x="120" y="384" text-anchor="middle" font-family="sans-serif" font-size="12.5" fill="#5c4028">' + title + '</text>' +
    '<text x="120" y="475" text-anchor="middle" font-family="Noto Serif TC, serif" font-size="18" fill="' + accent + '" opacity="0.7">千古英風</text>' +
    '</svg>';
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

const BATTLE_PLAYLISTS = {
  daiviet_tong: Array.of(
    { title: "Nam Quốc Sơn Hà — Erik, Phương Mỹ Chi, RTee", file: "assets/music/nam-quoc-son-ha.mp3" },
    { title: "Dòng Máu Lạc Hồng", file: "assets/music/dong-mau-lac-hong.mp3" }
  ),
  daiviet_nguyenmong: Array.of(
    { title: "Hội Nghị Diên Hồng — Lưu Hữu Phước", file: "assets/music/hoi-nghi-dien-hong.mp3" },
    { title: "Một Vòng Việt Nam", file: "assets/music/mot-vong-viet-nam.mp3" }
  ),
  daiviet_thanh: Array.of(
    { title: "Đất Nước Lời Ru", file: "assets/music/dat-nuoc-loi-ru.mp3" },
    { title: "Hào Khí Tây Sơn", file: "assets/music/hao-khi-tay-son.mp3" }
  ),
  daiviet_champa: Array.of(
    { title: "Thịnh Vượng Việt Nam Sáng Ngời", file: "assets/music/thinh-vuong-viet-nam.mp3" },
    { title: "Việt Nam Kiêu Hãnh", file: "assets/music/viet-nam-kieu-hanh.mp3" }
  ),
  shared_north: Array.of(
    { title: "Quan Sơn Tửu", file: "assets/music/quan-son-tuu.mp3" },
    { title: "Bích Thượng Quan", file: "assets/music/bich-thuong-quan.mp3" },
    { title: "Thiên Hạ — Trương Kiệt", file: "assets/music/thien-ha.mp3" },
    { title: "Tướng Quân Lệnh", file: "assets/music/tuong-quan-lenh.mp3" }
  )
};

const BATTLES = {
  daiviet_tong: {
    title: "Đại Việt – Tống",
    subtitle: "Phòng tuyến sông Như Nguyệt — Đại Việt (Đỏ · Nôm) đối đầu Tống (Xanh · Hán)",
    riverLeft: "南國山河南帝居",
    riverCenter: "如月江",
    riverRight: "截然定分在天書",
    playlistKey: "daiviet_tong",
    heroLeft: {
      name: "Lý Thường Kiệt",
      title: "Phòng tuyến Như Nguyệt",
      img: "assets/ly-thuong-kiet.jpg",
      fallback: makeHeroPortrait("Lý Thường Kiệt", "Phòng tuyến Như Nguyệt", "常傑", "#fdf3dc", "#e8cfa0", "#9e1b1b")
    },
    heroRight: {
      name: "Nhạc Phi",
      title: "Tinh Trung Báo Quốc · Đại Tống",
      img: "assets/nhac-phi.jpg",
      fallback: makeHeroPortrait("Nhạc Phi", "Tinh Trung Báo Quốc", "岳飛", "#eef6fb", "#c7dfee", "#164e78")
    },
    top: {
      name: "Tống",
      script: "han",
      theme: "blue",
      citadels: Array.of("Liêm Châu", "Khai Phong", "Ung Châu", "Khâm Châu", "Biện Kinh", "Lạc Dương", "Trường An", "Thái Nguyên", "Hàng Châu", "Thành Đô", "Tô Châu"),
      citadelGlyphs: Array.of("廉州", "開封", "邕州", "欽州", "汴京", "洛陽", "長安", "太原", "杭州", "成都", "蘇州")
    },
    bot: {
      name: "Đại Việt",
      script: "nom",
      theme: "red",
      citadels: Array.of("Tây Đô", "Thăng Long", "Hoa Lư", "Cổ Loa", "Thiên Trường", "Vạn Kiếp", "Nghệ An", "Thuận Hóa", "Phú Xuân", "Bạch Đằng", "Hoa Châu"),
      citadelGlyphs: Array.of("西都", "昇龍", "華閭", "古螺", "天長", "萬劫", "乂安", "順化", "富春", "白藤", "化州")
    }
  },
  daiviet_nguyenmong: {
    title: "Đại Việt – Nguyên Mông",
    subtitle: "Hào khí Đông A — Đại Việt (Đỏ · Nôm) đối đầu Nguyên Mông (Xanh · Mông Cổ cổ)",
    riverLeft: "奪槊章陽渡",
    riverCenter: "白藤江",
    riverRight: "擒胡鹹子關",
    playlistKey: "daiviet_nguyenmong",
    heroLeft: {
      name: "Trần Hưng Đạo",
      title: "Hào khí Đông A · Bạch Đằng",
      img: "assets/tran-hung-dao.jpg",
      fallback: makeHeroPortrait("Trần Hưng Đạo", "Hào khí Đông A", "興道", "#fdf3dc", "#e8cfa0", "#9e1b1b")
    },
    heroRight: {
      name: "Hốt Tất Liệt",
      title: "Nguyên Thế Tổ · Hoàng Đế Đại Nguyên",
      img: "assets/hot-tat-liet.jpg",
      fallback: makeHeroPortrait("Hốt Tất Liệt", "Nguyên Thế Tổ", "忽必烈", "#eef6fb", "#c7dfee", "#164e78")
    },
    top: { name: "Nguyên Mông", script: "mongol", theme: "blue", citadels: Array.of("Đại Đô", "Thượng Đô", "Hòa Lâm", "Ứng Xương", "Khai Bình", "Cáp Lạp", "Tát Mã", "Bát Lạt", "Đôn Hoàng", "Cam Túc", "Tây Hạ") },
    bot: { name: "Đại Việt", script: "nom", theme: "red", citadels: Array.of("Vạn Kiếp", "Thăng Long", "Thiên Trường", "Tây Kết", "Chương Dương", "Hàm Tử", "Đông Bộ Đầu", "Bình Lệ", "Vân Đồn", "Bạch Đằng", "Lục Đầu") }
  },
  daiviet_thanh: {
    title: "Đại Việt – Thanh",
    subtitle: "Ngọc Hồi Đống Đa — Đại Việt (Đỏ · Nôm) đối đầu Đại Thanh (Vàng · Mãn Châu)",
    riverLeft: "打 cho để dài tóc",
    riverCenter: "清池江",
    riverRight: "打 cho để đen răng",
    playlistKey: "daiviet_thanh",
    heroLeft: {
      name: "Quang Trung",
      title: "Ngọc Hồi – Đống Đa",
      img: "assets/quang-trung.jpg",
      fallback: makeHeroPortrait("Quang Trung", "Ngọc Hồi – Đống Đa", "光中", "#fdf3dc", "#e8cfa0", "#9e1b1b")
    },
    heroRight: {
      name: "Càn Long",
      title: "Thập Toàn Võ Công · Đại Thanh",
      img: "assets/can-long.jpg",
      fallback: makeHeroPortrait("Càn Long", "Thập Toàn Võ Công", "乾隆", "#fef9e7", "#f7dc6f", "#b45309")
    },
    top: { name: "Đại Thanh", script: "manchu", theme: "gold", citadels: Array.of("Bắc Kinh", "Thịnh Kinh", "Hưng Kinh", "Cẩm Châu", "Nhiệt Hà", "Thiên Tân", "Quảng Tây", "Vân Nam", "Lưỡng Quảng", "Sơn Đông", "Hà Nam") },
    bot: { name: "Đại Việt", script: "nom", theme: "red", citadels: Array.of("Phú Xuân", "Thăng Long", "Ngọc Hồi", "Đống Đa", "Quy Nhơn", "Gia Định", "Nghệ An", "Thanh Hóa", "Hà Hồi", "Khương Thượng", "Sơn Nam") }
  },
  minh_thanh: {
    title: "Minh – Thanh",
    subtitle: "Sơn Hải Quan — Đại Minh (Đỏ · Chữ Hán) đối đầu Đại Thanh (Vàng · Mãn Châu)",
    riverLeft: "衝冠一怒為紅顏",
    riverCenter: "山海關",
    riverRight: "鐵騎長驅入燕京",
    playlistKey: "shared_north",
    heroLeft: {
      name: "Chu Nguyên Chương",
      title: "Hồng Vũ Đại Đế · Đại Minh",
      img: "assets/chu-nguyen-chuong.jpg",
      fallback: makeHeroPortrait("Chu Nguyên Chương", "Hồng Vũ Đại Đế", "洪武", "#fdf3dc", "#e8cfa0", "#9e1b1b")
    },
    heroRight: {
      name: "Nỗ Nhĩ Cáp Xích",
      title: "Thái Tổ Đại Thanh",
      img: "assets/no-nhi-cap-xich.jpg",
      fallback: makeHeroPortrait("Nỗ Nhĩ Cáp Xích", "Thái Tổ Đại Thanh", "太祖", "#fef9e7", "#f7dc6f", "#b45309")
    },
    top: { name: "Đại Thanh", script: "manchu", theme: "gold", citadels: Array.of("Thịnh Kinh", "Hưng Kinh", "Liêu Dương", "Cẩm Châu", "Hắc Long", "Cát Lâm", "Ninh Cổ Tháp", "Phụng Thiên", "Tùng Hoa", "Hắc Thủy", "Nhiệt Hà") },
    bot: { name: "Đại Minh", script: "han", theme: "red", citadels: Array.of("Nam Kinh", "Bắc Kinh", "Sơn Hải Quan", "Tuyên Phủ", "Đại Đồng", "Liêu Đông", "Tế Nam", "Khai Phong", "Hàng Châu", "Phượng Dương", "Tuyên Hóa") }
  },
  bothai_duong: {
    title: "Bột Hải – Đường",
    subtitle: "Hải Đông Thịnh Quốc — Bột Hải (Tím · Triều Tiên) đối đầu Đại Đường (Đỏ · Chữ Hán)",
    riverLeft: "海東盛國威震北",
    riverCenter: "鴨綠江",
    riverRight: "大唐天可汗定邊",
    playlistKey: "shared_north",
    heroLeft: {
      name: "Đường Thái Tông",
      title: "Trinh Quán Chi Trị · Đại Đường",
      img: "assets/duong-thai-tong.jpg",
      fallback: makeHeroPortrait("Đường Thái Tông", "Trinh Quán Chi Trị", "貞觀", "#fdf3dc", "#e8cfa0", "#9e1b1b")
    },
    heroRight: {
      name: "Đại Tộ Vinh",
      title: "Cao Vương · Bột Hải",
      img: "assets/dai-to-vinh.jpg",
      fallback: makeHeroPortrait("Đại Tộ Vinh", "Cao Vương Bột Hải", "渤海", "#f5eef8", "#d7bde2", "#6b21a8")
    },
    top: { name: "Bột Hải", script: "korean", theme: "purple", citadels: Array.of("Thượng Kinh", "Trung Kinh", "Đông Kinh", "Nam Kinh", "Tây Kinh", "Hốt Hãn", "Thiết Lợi", "Hoài Viễn", "An Viễn", "Mạt Hạt", "Long Tuyền") },
    bot: { name: "Đại Đường", script: "han", theme: "red", citadels: Array.of("Lạc Dương", "Trường An", "An Đông", "U Châu", "Doanh Châu", "Tịnh Châu", "Thái Nguyên", "Đăng Châu", "Lai Châu", "Bình Lư", "Lạc Ấp") }
  },
  daiviet_champa: {
    title: "Đại Việt – Chăm Pa",
    subtitle: "Trường Sa Đồ Bàn — Đại Việt (Đỏ · Nôm) đối đầu Chăm Pa (Cam Tháp Bà · Chăm Cổ)",
    riverLeft: "南國山河帝業昌",
    riverCenter: "靈江界",
    riverRight: "占城古塔鎮南疆",
    playlistKey: "daiviet_champa",
    heroLeft: {
      name: "Lê Thánh Tông",
      title: "Hồng Đức Thịnh Thế · Đại Việt",
      img: "assets/le-thanh-tong.jpg",
      fallback: makeHeroPortrait("Lê Thánh Tông", "Hồng Đức Thịnh Thế", "洪德", "#fdf3dc", "#e8cfa0", "#9e1b1b")
    },
    heroRight: {
      name: "Chế Bồng Nga",
      title: "Anh hùng Chiêm Thành",
      img: "assets/che-bong-nga.jpg",
      fallback: makeHeroPortrait("Chế Bồng Nga", "Anh hùng Chiêm Thành", "占城", "#fdf2e9", "#f5cba7", "#c2410c")
    },
    top: { name: "Chăm Pa", script: "cham", theme: "orange", citadels: Array.of("Indrapura", "Vijaya", "Kauthara", "Panduranga", "Amaravati", "Simhapura", "Sri Banoy", "Po Nagar", "Thị Nại", "Chà Bàn", "Cổ Lũy") },
    bot: { name: "Đại Việt", script: "nom", theme: "red", citadels: Array.of("Nghệ An", "Thăng Long", "Thuận Hóa", "Hoa Lư", "Tân Bình", "Tư Nghĩa", "Hoài Nhơn", "Diễn Châu", "Hà Tĩnh", "Quảng Bình", "Bố Chính") }
  },
  kim_lieu: {
    title: "Kim – Liêu",
    subtitle: "Thảo nguyên Liêu Đông — Đại Kim (Vàng · Triều Tiên) đối đầu Đại Liêu (Xám · Chữ Tạng)",
    riverLeft: "女真鐵騎起白山",
    riverCenter: "混同江",
    riverRight: "契丹五京守遼水",
    playlistKey: "shared_north",
    heroLeft: {
      name: "Hoàn Nhan A Cốt Đả",
      title: "Thái Tổ Đại Kim",
      img: "assets/hoan-nhan-a-cot-da.jpg",
      fallback: makeHeroPortrait("Hoàn Nhan A Cốt Đả", "Thái Tổ Đại Kim", "大金", "#fef9e7", "#f7dc6f", "#b45309")
    },
    heroRight: {
      name: "Gia Luật A Bảo Cơ",
      title: "Thái Tổ Đại Liêu",
      img: "assets/gia-luat-a-bao-co.jpg",
      fallback: makeHeroPortrait("Gia Luật A Bảo Cơ", "Thái Tổ Đại Liêu", "大遼", "#f2f4f4", "#ccd1d1", "#374151")
    },
    top: { name: "Đại Liêu", script: "tibetan", theme: "gray", citadels: Array.of("Thượng Kinh", "Trung Kinh", "Nam Kinh", "Tây Kinh", "Đông Kinh", "Lâm Hoàng", "Đại Định", "Tích Tân", "Đại Đồng", "Hoàng Long", "Phủ Châu") },
    bot: { name: "Đại Kim", script: "korean", theme: "gold", citadels: Array.of("Hội Ninh", "Yên Kinh", "Biện Kinh", "Liêu Dương", "Trường Bạch", "Áp Lục", "Hỗn Đồng", "Ninh Giang", "Tân Châu", "Hàm Bình", "Thượng Đô") }
  }
};
const SCRIPTS = {
  han: {
    base: {
      de: "帝", thai_hau: "太后", thuong_hoang: "太上", hau: "后",
      tuong_quan: "將", xe: "車", phao: "砲", ma: "馬",
      tuong: "象", cung: "弓", tot: "卒", thanh: "城",
      long: "龍", sung: "銃", than: "神", kiem: "劍", chim: "鳥", hoang: "皇",
      thai_su: "師", thua_tuong: "相", thai_uy: "尉", ngu_su: "史"
    },
    promoted: {
      xe: "火車", phao: "石砲", ma: "刀馬", tuong_quan: "大將",
      cung: "人弓", tuong: "士象", hau: "鬼后", tot: "止卒",
      long: "羽龍", sung: "火銃", than: "天神", kiem: "金劍", chim: "風鳥", hoang: "王皇"
    }
  },
  nom: {
    base: {
      de: "帝", thai_hau: "太后", thuong_hoang: "太上", hau: "后",
      tuong_quan: "將", xe: "車", phao: "砲", ma: "馬",
      tuong: "象", cung: "弓", tot: "卒", thanh: "城",
      long: "龍", sung: "銃", than: "神", kiem: "劍", chim: "鳥", hoang: "皇",
      thai_su: "師", thua_tuong: "相", thai_uy: "尉", ngu_su: "史"
    },
    promoted: {
      xe: "火車", phao: "石砲", ma: "刀馬", tuong_quan: "大將",
      cung: "人弓", tuong: "士象", hau: "鬼后", tot: "止卒",
      long: "羽龍", sung: "火銃", than: "天神", kiem: "金劍", chim: "風鳥", hoang: "王皇"
    }
  },
  mongol: {
    base: {
      de: "ᠬᠠᠭᠠᠨ", thai_hau: "ᠬᠠᠲᠤᠨ", thuong_hoang: "ᠳᠡᠭᠡᠳᠦ", hau: "ᠭᠦᠨᠵᠦ",
      tuong_quan: "ᠨᠣᠶᠠᠨ", xe: "ᠲᠡᠷᠭᠡ", phao: "ᠦᠬᠡᠷ", ma: "ᠮᠣᠷᠢ",
      tuong: "ᠵᠠᠭᠠᠨ", cung: "ᠨᠤᠮᠤ", tot: "ᠴᠡᠷᠢᠭ", thanh: "ᠬᠣᠲᠠ",
      long: "ᠯᠤᠤ", sung: "ᠪᠤᠤ", than: "ᠲᠩᠷᠢ", kiem: "ᠢᠯᠳᠦ", chim: "ᠰᠢᠪᠠᠭᠤ", hoang: "ᠬᠠᠩ",
      thai_su: "ᠪᠠᠭᠰᠢ", thua_tuong: "ᠴᠢᠩᠰᠠᠩ", thai_uy: "ᠵᠠᠩᠵᠤᠨ", ngu_su: "ᠲᠦᠰᠢᠮᠡᠯ"
    },
    promoted: {
      xe: "ᠭᠠᠯ ᠲᠡᠷᠭᠡ", phao: "ᠴᠢᠯᠠᠭᠤ ᠦᠬᠡᠷ", ma: "ᠢᠯᠳᠦ ᠮᠣᠷᠢ", tuong_quan: "ᠶᠡᠬᠡ ᠨᠣᠶᠠᠨ",
      cung: "ᠬᠦᠮᠦᠨ ᠨᠤᠮᠤ", tuong: "ᠪᠠᠭᠠᠲᠤᠷ ᠵᠠᠭᠠᠨ", hau: "ᠰᠦᠨᠡᠰᠦ ᠭᠦᠨᠵᠦ", tot: "ᠵᠣᠭᠰᠣ ᠴᠡᠷᠢᠭ",
      long: "ᠥᠳᠦ ᠯᠤᠤ", sung: "ᠭᠠᠯ ᠪᠤᠤ", than: "ᠣᠭᠲᠠᠷᠭᠤᠢ ᠲᠩᠷᠢ", kiem: "ᠠᠯᠲᠠ ᠢᠯᠳᠦ", chim: "ᠰᠠᠯᠬᠢ ᠰᠢᠪᠠᠭᠤ", hoang: "ᠡᠵᠡᠨ ᠬᠠᠩ"
    }
  },
  manchu: {
    base: {
      de: "ᡥᠠᠨ", thai_hau: "ᡥᡝᡥᡝ", thuong_hoang: "ᡩᡝᡵᡤᡳ", hau: "ᡤᡠᠩᠵᡠ",
      tuong_quan: "ᠵᠠᠩᡤᡳᠨ", xe: "ᠰᡝᠵᡝᠨ", phao: "ᡦᠣᠣ", ma: "ᠮᠣᡵᡳᠨ",
      tuong: "ᠰᡠᡶᠠᠨ", cung: "ᠪᡝᡵᡳ", tot: "ᠴᠣᠣᡥᠠ", thanh: "ᡥᠣᡨᠣᠨ",
      long: "ᠮᡠᡩᡠᡵᡳ", sung: "ᠮᡳᠶᠣᠣᠴᠠᠨ", than: "ᡝᠨᡩᡠᡵᡳ", kiem: "ᠯᠣᡥᠣ", chim: "ᡤᠠᠰᡥᠠ", hoang: "ᠸᠠᠩ",
      thai_su: "ᠰᡝᡶᡠ", thua_tuong: "ᠠᠯᡳᡥᠠ", thai_uy: "ᡥᡳᠶᠠ", ngu_su: "ᡥᠠᡶᠠᠨ"
    },
    promoted: {
      xe: "ᡨᡠᠸᠠ ᠰᡝᠵᡝᠨ", phao: "ᠸᡝᡥᡝ ᡦᠣᠣ", ma: "ᠯᠣᡥᠣ ᠮᠣᡵᡳᠨ", tuong_quan: "ᠠᠮᠪᠠ ᠵᠠᠩᡤᡳᠨ",
      cung: "ᠨᡳᠶᠠᠯᠮᠠ ᠪᡝᡵᡳ", tuong: "ᡥᠠᡶᠠᠨ ᠰᡠᡶᠠᠨ", hau: "ᡳᠪᠠᡤᠠᠨ ᡤᡠᠩᠵᡠ", tot: "ᡳᠯᡳ ᠴᠣᠣᡥᠠ",
      long: "ᡩᡝᡨᡥᡝ ᠮᡠᡩᡠᡵᡳ", sung: "ᡨᡠᠸᠠ ᠮᡳᠶᠣᠣᠴᠠᠨ", than: "ᠠᠪᡴᠠ ᡝᠨᡩᡠᡵᡳ", kiem: "ᠠᡳᠰᡳᠨ ᠯᠣᡥᠣ", chim: "ᡝᡩᡠᠨ ᡤᠠᠰᡥᠠ", hoang: "ᡥᠠᠨ ᠸᠠᠩ"
    }
  },
  korean: {
    base: {
      de: "제", thai_hau: "태후", thuong_hoang: "태상", hau: "후",
      tuong_quan: "장", xe: "차", phao: "포", ma: "마",
      tuong: "상", cung: "궁", tot: "졸", thanh: "성",
      long: "룡", sung: "총", than: "신", kiem: "검", chim: "조", hoang: "황",
      thai_su: "사", thua_tuong: "상", thai_uy: "위", ngu_su: "사관"
    },
    promoted: {
      xe: "화차", phao: "석포", ma: "도마", tuong_quan: "대장",
      cung: "인궁", tuong: "사상", hau: "귀후", tot: "지졸",
      long: "우룡", sung: "화총", than: "천신", kiem: "금검", chim: "풍조", hoang: "왕황"
    }
  },
  cham: {
    base: {
      de: "ꨀꨇ", thai_hau: "ꨀꨟ", thuong_hoang: "ꨀꨝ", hau: "ꨑꨪ",
      tuong_quan: "ꨚꨮ", xe: "ꨣꨓ", phao: "ꨜꨩ", ma: "ꨀꨧ",
      tuong: "ꨤꨩ", cung: "ꨚꨗ", tot: "ꨤꨪꨘ", thanh: "ꨝꨣ",
      long: "ꨤꨮꨭ", sung: "ꨜꨮꨭ", than: "ꨢꨇ", kiem: "ꨓꨱ", chim: "ꨌꨪꨟ", hoang: "ꨚꨮꨓꨭ",
      thai_su: "ꨈꨮꨣꨮ", thua_tuong: "ꨟꨘꨓꨪ", thai_uy: "ꨧꨱꨘꨩ", ngu_su: "ꨚꨮꨕꨩ"
    },
    promoted: {
      xe: "ꨀꨚꨪ ꨣꨓ", phao: "ꨝꨓꨭ ꨜꨩ", ma: "ꨓꨱ ꨀꨧ", tuong_quan: "ꨣꨗ ꨚꨮ",
      cung: "ꨟꨘ ꨚꨗ", tuong: "ꨧꨪ ꨤꨩ", hau: "ꨝꨭꨓ ꨑꨪ", tot: "ꨍꨯ ꨤꨪꨘ",
      long: "ꨝꨤꨭ ꨤꨮꨭ", sung: "ꨀꨚꨪ ꨜꨮꨭ", than: "ꨤꨪꨘ ꨢꨇ", kiem: "ꨟꨧ ꨓꨱ", chim: "ꨀꨗꨪꨘ ꨌꨪꨟ", hoang: "ꨀꨇ ꨚꨮꨓꨭ"
    }
  },
  tibetan: {
    base: {
      de: "རྒྱལ", thai_hau: "ཡུམ", thuong_hoang: "ཡབ", hau: "བཙུན",
      tuong_quan: "དམག", xe: "ཤིང", phao: "སྒྱོགས", ma: "རྟ",
      tuong: "གླང", cung: "གཞུ", tot: "དཔུང", thanh: "མཁར",
      long: "འབྲུག", sung: "མེ་མདའ", than: "ལྷ", kiem: "རལ་གྲི", chim: "བྱ", hoang: "རྒྱལ་སྲས",
      thai_su: "སློབ", thua_tuong: "བློན", thai_uy: "དཔོན", ngu_su: "ཞིབ"
    },
    promoted: {
      xe: "མེ་ཤིང", phao: "རྡོ་སྒྱོགས", ma: "གྲི་རྟ", tuong_quan: "ཆེ་དམག",
      cung: "མི་གཞུ", tuong: "དཔའ་གླང", hau: "འདྲེ་བཙུན", tot: "འགོག་དཔུང",
      long: "གཤོག་འབྲུག", sung: "མེ་མདའ་ཆེ", than: "གནམ་ལྷ", kiem: "གསེར་གྲི", chim: "རླུང་བྱ", hoang: "དབང་སྲས"
    }
  }
};
const PIECE_INFO = {
  de: { name: "Đế", desc: "Bản 9×10 đi 1 ô; bản 21×21 đi thẳng ngang/dọc tối đa 3 ô trong cung (không xuất cung); giữ luật lộ mặt Đế." },
  thai_hau: { name: "Hoàng Thái Hậu", desc: "Bản 9×10 chéo 1–2 ô; bản 21×21 chéo tối đa 3 ô trong cung (không xuất cung)." },
  thuong_hoang: { name: "Thái Thượng Hoàng", desc: "Bản 9×10 chéo 1–2 ô; bản 21×21 chéo tối đa 3 ô trong cung (không xuất cung)." },
  thai_su: { name: "Thái Sư", desc: "Quan triều đình trấn giữ trong cung (21×21): đi và ăn 1 ô xung quanh 8 hướng trong cung." },
  thua_tuong: { name: "Thừa Tướng", desc: "Quan triều đình trấn giữ trong cung (21×21): đi và ăn 1–2 ô ngang/dọc trong cung (có cản chân)." },
  thai_uy: { name: "Thái Úy", desc: "Quan võ hộ giá trong cung (21×21): nhảy chữ L (như Mã, có cản chân) trong phạm vi cung." },
  ngu_su: { name: "Ngự Sử", desc: "Quan giám sát trong cung (21×21): đi ngang/dọc và ăn nhảy qua 1 ngòi trong phạm vi cung." },
  hau: { name: "Hậu", desc: "Đi như Hậu cờ vua (8 hướng vô hạn); phong cấp ghép bộ Quỷ thêm Mã và Tượng Janggi không cản chân." },
  tuong_quan: { name: "Tướng", desc: "Như Xe, Pháo và Mã (có cản chân); phong cấp ghép bộ Đại thêm đi và ăn chéo 1–2 ô." },
  xe: { name: "Xe", desc: "Ngang/dọc vô hạn; phong cấp ghép bộ Hỏa thêm đi và ăn chéo vô hạn." },
  phao: { name: "Pháo", desc: "Ngang/dọc, ăn nhảy 1 ngòi; phong cấp ghép bộ Thạch thêm ăn nhảy 2 ngòi ngang/dọc và đi chéo 1 ô." },
  ma: { name: "Mã", desc: "Nhảy chữ L có cản chân; phong cấp ghép bộ Đao nhảy chữ L không cản chân và đi thẳng/chéo 1–3 ô." },
  tuong: { name: "Tượng", desc: "Chéo 2 hoặc 4 bước (có cản mắt); phong cấp ghép bộ Sĩ đi và ăn chéo vô hạn." },
  cung: { name: "Cung", desc: "Tối đa 3 ô tính cả ô đứng (2 bước) 8 hướng, ăn trực tiếp hoặc nhảy 1 ngòi; phong cấp ghép bộ Nhân thêm đi thẳng vô hạn." },
  tot: { name: "Tốt", desc: "Tiến 1 ô, qua sông đi thêm ngang 1 ô; phong cấp ghép bộ Chỉ đi và ăn 1 ô xung quanh 8 hướng." },
  thanh: { name: "Thành", desc: "Đi và ăn 1 ô xung quanh 8 hướng; chứa không giới hạn quân đồn trú; mất Thành trừ 250 Elo + điểm quân trong Thành." },
  long: { name: "Long", desc: "Bay ăn thẳng vượt qua tối đa 3 quân cản và đi/ăn chéo 4 ô; phong cấp ghép bộ Vũ thêm đi chéo vô hạn, Mã và Tượng Janggi không cản chân." },
  sung: { name: "Súng", desc: "Đi thẳng 8 ô, nhảy qua đầu 1 quân để ăn (tầm 12 ô); phong cấp ghép bộ Hỏa đi thẳng vô hạn, ăn trực tiếp hoặc nhảy qua tối đa 6 quân + Tượng Janggi không cản chân." },
  than: { name: "Thần", desc: "Đi như Hậu cờ vua (8 hướng vô hạn); phong cấp ghép bộ Thiên thêm ăn nhảy cách tối đa 3 quân theo 8 hướng." },
  kiem: { name: "Kiếm", desc: "Đi thẳng 1–3 ô và chéo 1 ô; phong cấp ghép bộ Kim đi thẳng vô hạn và chéo 1–3 ô." },
  chim: { name: "Chim", desc: "Đi và ăn chéo tối đa 5 ô; phong cấp ghép bộ Phong đi thẳng vô hạn và chéo tối đa 7 ô." },
  hoang: { name: "Hoàng", desc: "Đi và ăn xung quanh 1 ô (8 hướng); phong cấp ghép bộ Vương thêm đi thẳng vô hạn." }
};
const PROMOTED_RADICAL_NAMES = {
  xe: "bộ Hỏa",
  phao: "bộ Thạch",
  ma: "bộ Đao",
  tuong_quan: "bộ Đại",
  cung: "bộ Nhân",
  tuong: "bộ Sĩ",
  hau: "bộ Quỷ",
  tot: "bộ Chỉ",
  long: "bộ Vũ",
  sung: "bộ Hỏa",
  than: "bộ Thiên",
  kiem: "bộ Kim",
  chim: "bộ Phong",
  hoang: "bộ Vương"
};
const PROMOTABLE_TYPES = new Set(Array.of(
  "xe", "phao", "ma", "tuong_quan", "cung", "tuong", "hau", "tot",
  "long", "sung", "than", "kiem", "chim", "hoang"
));
function getGlyphForPiece(scriptKey, pieceType, promoted, customGlyph) {
  if (customGlyph && !promoted) return customGlyph;
  const pack = SCRIPTS[scriptKey] || SCRIPTS.han;
  if (promoted && pack.promoted[pieceType]) return pack.promoted[pieceType];
  return pack.base[pieceType] || "?";
}
function canPromoteAt(piece, r) {
  if (!piece || piece.hidden || piece.promoted) return false;
  if (!PROMOTABLE_TYPES.has(piece.type)) return false;
  if (BOARD_SIZE === "21x21") {
    return piece.side === "top" ? r >= 11 : r <= 9;
  }
  return piece.side === "top" ? r >= 5 : r <= 4;
}
function promotePiece(piece) {
  piece.promoted = true;
  piece.nom = getGlyphForPiece(piece.script, piece.type, true);
  piece.radicalNote = PROMOTED_RADICAL_NAMES[piece.type] || "Phong cấp";
}
function coordToRC(coord) {
  return Array.of(ROW_LETTERS.indexOf(coord.charAt(0)), Number(coord.slice(1)) - 1);
}
function rcToCoord(r, c) {
  return ROW_LETTERS.at(r) + String(c + 1);
}
function inBoard(r, c) {
  return r >= 0 && r < ROWS && c >= 0 && c < COLS;
}
function inPalace(r, c, side) {
  if (BOARD_SIZE === "21x21") {
    const inCol = c >= 7 && c <= 13;
    const inRow = side === "top" ? r >= 0 && r <= 6 : r >= 14 && r <= 20;
    return inCol && inRow;
  }
  const inCol = c >= 3 && c <= 5;
  const inRow = side === "top" ? r >= 0 && r <= 2 : r >= 7 && r <= 9;
  return inCol && inRow;
}
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr.at(i);
    arr.splice(i, 1, arr.at(j));
    arr.splice(j, 1, tmp);
  }
  return arr;
}
function createInitialBoard(battleKey, variant, sizeKey) {
  if (sizeKey) setBoardDimensions(sizeKey);
  const cfg = BATTLES[battleKey] || BATTLES.daiviet_tong;
  const isMystery = variant === "mystery";
  const promotedSide =
    variant === "handicap_top"
      ? "top"
      : variant === "handicap_bot"
        ? "bot"
        : "";
  const board = Array.from({ length: ROWS }, function () {
    return Array(COLS).fill(null);
  });
  const slots = Array.of();
  function addSlot(coord, side, type, customLabel, customGlyph) {
    const pos = coordToRC(coord);
    const sideCfg = side === "top" ? cfg.top : cfg.bot;
    const meta = PIECE_INFO[type];
    const glyph = getGlyphForPiece(sideCfg.script, type, false, customGlyph);
    slots.push({
      r: pos.at(0),
      c: pos.at(1),
      side: side,
      script: sideCfg.script,
      theme: sideCfg.theme,
      slotType: type,
      realType: type,
      label: customLabel || meta.name,
      nom: glyph
    });
  }
  const topCit = cfg.top.citadels;
  const topCitG = cfg.top.citadelGlyphs || Array.of();
  const botCit = cfg.bot.citadels;
  const botCitG = cfg.bot.citadelGlyphs || Array.of();
  if (BOARD_SIZE === "21x21") {
    CITADEL_COLS_21.forEach(function (col, idx) {
      addSlot("B" + col, "top", "thanh", topCit.at(idx) || "Thành", topCitG.at(idx) || "");
      addSlot("T" + col, "bot", "thanh", botCit.at(idx) || "Thành", botCitG.at(idx) || "");
    });
    addSlot("A1", "top", "long");
    addSlot("A2", "top", "sung");
    addSlot("A3", "top", "than");
    addSlot("A4", "top", "kiem");
    addSlot("A5", "top", "chim");
    addSlot("A6", "top", "hoang");
    addSlot("A7", "top", "xe");
    addSlot("A8", "top", "thai_hau");
    addSlot("A9", "top", "tuong");
    addSlot("A10", "top", "ma");
    addSlot("A11", "top", "de");
    addSlot("A12", "top", "ma");
    addSlot("A13", "top", "tuong");
    addSlot("A14", "top", "thuong_hoang");
    addSlot("A15", "top", "xe");
    addSlot("A16", "top", "hoang");
    addSlot("A17", "top", "chim");
    addSlot("A18", "top", "kiem");
    addSlot("A19", "top", "than");
    addSlot("A20", "top", "sung");
    addSlot("A21", "top", "long");
    addSlot("U1", "bot", "long");
    addSlot("U2", "bot", "sung");
    addSlot("U3", "bot", "than");
    addSlot("U4", "bot", "kiem");
    addSlot("U5", "bot", "chim");
    addSlot("U6", "bot", "hoang");
    addSlot("U7", "bot", "xe");
    addSlot("U8", "bot", "thai_hau");
    addSlot("U9", "bot", "tuong");
    addSlot("U10", "bot", "ma");
    addSlot("U11", "bot", "de");
    addSlot("U12", "bot", "ma");
    addSlot("U13", "bot", "tuong");
    addSlot("U14", "bot", "thuong_hoang");
    addSlot("U15", "bot", "xe");
    addSlot("U16", "bot", "hoang");
    addSlot("U17", "bot", "chim");
    addSlot("U18", "bot", "kiem");
    addSlot("U19", "bot", "than");
    addSlot("U20", "bot", "sung");
    addSlot("U21", "bot", "long");
// Quan Lại triều đình trong Cung 7x7
    addSlot("C11", "top", "thai_su");
    addSlot("C10", "top", "thua_tuong");
    addSlot("C12", "top", "thua_tuong");
    addSlot("D9", "top", "thai_uy");
    addSlot("D13", "top", "thai_uy");
    addSlot("E9", "top", "ngu_su");
    addSlot("E13", "top", "ngu_su");
    addSlot("S11", "bot", "thai_su");
    addSlot("S10", "bot", "thua_tuong");
    addSlot("S12", "bot", "thua_tuong");
    addSlot("R9", "bot", "thai_uy");
    addSlot("R13", "bot", "thai_uy");
    addSlot("Q9", "bot", "ngu_su");
    addSlot("Q13", "bot", "ngu_su");
    addSlot("D11", "top", "hau");
    addSlot("R11", "bot", "hau");
    addSlot("F1", "top", "tuong_quan");
    addSlot("F21", "top", "tuong_quan");
    addSlot("P1", "bot", "tuong_quan");
    addSlot("P21", "bot", "tuong_quan");
    addSlot("G8", "top", "cung");
    addSlot("G14", "top", "cung");
    addSlot("O8", "bot", "cung");
    addSlot("O14", "bot", "cung");
    const topCannonCols21 = Array.of(4, 9, 13, 18);
    const botCannonCols21 = Array.of(2, 10, 12, 20);
    for (const col of topCannonCols21) addSlot("G" + col, "top", "phao");
    for (const col of botCannonCols21) addSlot("O" + col, "bot", "phao");
    for (const col of PAWN_COLS_21) {
      addSlot("I" + col, "top", "tot");
      addSlot("M" + col, "bot", "tot");
    }
  } else {
    addSlot("A1", "top", "xe");
    addSlot("A2", "top", "ma");
    addSlot("A3", "top", "tuong");
    addSlot("A4", "top", "thuong_hoang");
    addSlot("A5", "top", "de");
    addSlot("A6", "top", "thai_hau");
    addSlot("A7", "top", "tuong");
    addSlot("A8", "top", "ma");
    addSlot("A9", "top", "xe");
    addSlot("B1", "top", "thanh", topCit.at(0), topCitG.at(0));
    addSlot("B3", "top", "thanh", topCit.at(1), topCitG.at(1));
    addSlot("B5", "top", "hau");
    addSlot("B7", "top", "thanh", topCit.at(2), topCitG.at(2));
    addSlot("B9", "top", "thanh", topCit.at(3), topCitG.at(3));
    addSlot("C1", "top", "tuong_quan");
    addSlot("C2", "top", "phao");
    addSlot("C4", "top", "cung");
    addSlot("C6", "top", "cung");
    addSlot("C8", "top", "phao");
    addSlot("C9", "top", "tuong_quan");
    for (const col of PAWN_COLS_9) addSlot("D" + col, "top", "tot");
    addSlot("J1", "bot", "xe");
    addSlot("J2", "bot", "ma");
    addSlot("J3", "bot", "tuong");
    addSlot("J4", "bot", "thai_hau");
    addSlot("J5", "bot", "de");
    addSlot("J6", "bot", "thuong_hoang");
    addSlot("J7", "bot", "tuong");
    addSlot("J8", "bot", "ma");
    addSlot("J9", "bot", "xe");
    addSlot("I1", "bot", "thanh", botCit.at(0), botCitG.at(0));
    addSlot("I3", "bot", "thanh", botCit.at(1), botCitG.at(1));
    addSlot("I5", "bot", "hau");
    addSlot("I7", "bot", "thanh", botCit.at(2), botCitG.at(2));
    addSlot("I9", "bot", "thanh", botCit.at(3), botCitG.at(3));
    addSlot("H1", "bot", "tuong_quan");
    addSlot("H2", "bot", "phao");
    addSlot("H4", "bot", "cung");
    addSlot("H6", "bot", "cung");
    addSlot("H8", "bot", "phao");
    addSlot("H9", "bot", "tuong_quan");
    for (const col of PAWN_COLS_9) addSlot("G" + col, "bot", "tot");
  }
  if (isMystery) {
    const sides = Array.of("top", "bot");
    for (const s of sides) {
      const sideSlots = slots.filter(function (item) {
        return item.side === s && item.slotType !== "de";
      });
      const pool = shuffleArray(
        sideSlots.map(function (item) {
          return { type: item.realType, label: item.label, nom: item.nom };
        })
      );
      sideSlots.forEach(function (item, idx) {
        const picked = pool.at(idx);
        item.realType = picked.type;
        item.label = picked.label;
        item.nom = picked.nom;
      });
    }
  }
  for (const s of slots) {
    const isHidden = isMystery && s.slotType !== "de";
    const piece = {
      side: s.side,
      type: s.realType,
      moveAsType: isHidden ? s.slotType : s.realType,
      script: s.script,
      theme: s.theme,
      hidden: isHidden,
      label: s.label,
      nom: s.nom,
      promoted: false,
      radicalNote: "",
      garrison: Array.of()
    };
    if (!isHidden && promotedSide && s.side === promotedSide && PROMOTABLE_TYPES.has(piece.type)) {
      promotePiece(piece);
    }
    board.at(s.r).splice(s.c, 1, piece);
  }
  return board;
}
function addSlideMoves(board, r, c, side, dirs, maxSteps, out, palaceOnly) {
  for (const d of dirs) {
    const dr = d.at(0);
    const dc = d.at(1);
    for (let step = 1; step <= maxSteps; step++) {
      const nr = r + dr * step;
      const nc = c + dc * step;
      if (!inBoard(nr, nc)) break;
      if (palaceOnly && !inPalace(nr, nc, side)) break;
      const target = board.at(nr).at(nc);
      if (!target) {
        out.push(Array.of(nr, nc));
      } else {
        if (target.side !== side) out.push(Array.of(nr, nc));
        break;
      }
    }
  }
}
function addFlyingMoves(board, r, c, side, dirs, maxSteps, maxHopPieces, out) {
  for (const d of dirs) {
    const dr = d.at(0);
    const dc = d.at(1);
    let hopped = 0;
    for (let step = 1; step <= maxSteps; step++) {
      const nr = r + dr * step;
      const nc = c + dc * step;
      if (!inBoard(nr, nc)) break;
      const target = board.at(nr).at(nc);
      if (!target) {
        out.push(Array.of(nr, nc));
      } else {
        if (target.side !== side) out.push(Array.of(nr, nc));
        hopped += 1;
        if (hopped > maxHopPieces) break;
      }
    }
  }
}
function addCannonMoves(board, r, c, side, dirs, maxSteps, out, palaceOnly) {
  for (const d of dirs) {
    const dr = d.at(0);
    const dc = d.at(1);
    let jumped = false;
    for (let step = 1; step <= maxSteps; step++) {
      const nr = r + dr * step;
      const nc = c + dc * step;
      if (!inBoard(nr, nc)) break;
      if (palaceOnly && !inPalace(nr, nc, side)) break;
      const target = board.at(nr).at(nc);
      if (!jumped) {
        if (!target) out.push(Array.of(nr, nc));
        else jumped = true;
      } else if (target) {
        if (target.side !== side) out.push(Array.of(nr, nc));
        break;
      }
    }
  }
}
function addExactScreensCaptureMoves(board, r, c, side, dirs, maxSteps, requiredScreens, out) {
  for (const d of dirs) {
    const dr = d.at(0);
    const dc = d.at(1);
    let jumped = 0;
    for (let step = 1; step <= maxSteps; step++) {
      const nr = r + dr * step;
      const nc = c + dc * step;
      if (!inBoard(nr, nc)) break;
      const target = board.at(nr).at(nc);
      if (target) {
        if (jumped < requiredScreens) {
          jumped += 1;
        } else {
          if (target.side !== side) out.push(Array.of(nr, nc));
          break;
        }
      }
    }
  }
}
function addRangeScreensCaptureMoves(board, r, c, side, dirs, maxSteps, minScreens, maxScreens, out) {
  for (const d of dirs) {
    const dr = d.at(0);
    const dc = d.at(1);
    let jumped = 0;
    for (let step = 1; step <= maxSteps; step++) {
      const nr = r + dr * step;
      const nc = c + dc * step;
      if (!inBoard(nr, nc)) break;
      const target = board.at(nr).at(nc);
      if (target) {
        if (jumped >= minScreens && jumped <= maxScreens && target.side !== side) {
          out.push(Array.of(nr, nc));
        }
        jumped += 1;
        if (jumped > maxScreens) break;
      }
    }
  }
}
function addKnightMoves(board, r, c, side, out, palaceOnly) {
  for (const k of KNIGHT_OFFSETS) {
    const dr = k.at(0);
    const dc = k.at(1);
    const legR = Math.abs(dr) === 2 ? r + dr / 2 : r;
    const legC = Math.abs(dc) === 2 ? c + dc / 2 : c;
    if (!inBoard(legR, legC) || board.at(legR).at(legC)) continue;
    const nr = r + dr;
    const nc = c + dc;
    if (!inBoard(nr, nc)) continue;
    if (palaceOnly && !inPalace(nr, nc, side)) continue;
    const target = board.at(nr).at(nc);
    if (!target || target.side !== side) out.push(Array.of(nr, nc));
  }
}
function addLeaperMoves(board, r, c, side, offsets, out) {
  for (const k of offsets) {
    const nr = r + k.at(0);
    const nc = c + k.at(1);
    if (!inBoard(nr, nc)) continue;
    const target = board.at(nr).at(nc);
    if (!target || target.side !== side) out.push(Array.of(nr, nc));
  }
}
function isDiagonalClear(board, r, c, stepR, stepC, steps) {
  for (let i = 1; i < steps; i++) {
    if (board.at(r + stepR * i).at(c + stepC * i)) return false;
  }
  return true;
}
function getPseudoMoves(board, r, c) {
  const piece = board.at(r).at(c);
  if (!piece) return Array.of();
  const side = piece.side;
  const type = piece.hidden ? piece.moveAsType : piece.type;
  const moves = Array.of();
  const maxSpan = Math.max(ROWS, COLS);
  const is21 = BOARD_SIZE === "21x21";
  if (type === "de") {
    const deSteps = is21 ? 3 : 1;
    addSlideMoves(board, r, c, side, DIRS_ORTHO, deSteps, moves, true);
  } else if (type === "thanh") {
    for (const d of DIRS_ALL) {
      const nr = r + d.at(0);
      const nc = c + d.at(1);
      if (!inBoard(nr, nc)) continue;
      const target = board.at(nr).at(nc);
      if (!target || target.side !== side) moves.push(Array.of(nr, nc));
    }
  } else if (type === "thai_hau" || type === "thuong_hoang") {
    const royalMax = is21 ? 3 : 2;
    addSlideMoves(board, r, c, side, DIRS_DIAG, royalMax, moves, true);
  } else if (type === "thai_su") {
    addSlideMoves(board, r, c, side, DIRS_ALL, 1, moves, true);
  } else if (type === "thua_tuong") {
    addSlideMoves(board, r, c, side, DIRS_ORTHO, 2, moves, true);
  } else if (type === "thai_uy") {
    addKnightMoves(board, r, c, side, moves, true);
  } else if (type === "ngu_su") {
    addCannonMoves(board, r, c, side, DIRS_ORTHO, maxSpan, moves, true);
  } else if (type === "hau") {
    addSlideMoves(board, r, c, side, DIRS_ALL, maxSpan, moves);
  } else if (type === "tuong_quan") {
    addSlideMoves(board, r, c, side, DIRS_ORTHO, maxSpan, moves);
    addCannonMoves(board, r, c, side, DIRS_ORTHO, maxSpan, moves);
    addKnightMoves(board, r, c, side, moves);
  } else if (type === "xe") {
    addSlideMoves(board, r, c, side, DIRS_ORTHO, maxSpan, moves);
  } else if (type === "phao") {
    addCannonMoves(board, r, c, side, DIRS_ORTHO, maxSpan, moves);
  } else if (type === "ma") {
    addKnightMoves(board, r, c, side, moves);
  } else if (type === "tuong") {
    for (const d of DIRS_DIAG) {
      const dr = d.at(0);
      const dc = d.at(1);
      for (const step of ELEPHANT_STEPS) {
        const nr = r + dr * step;
        const nc = c + dc * step;
        if (!inBoard(nr, nc)) continue;
        if (!isDiagonalClear(board, r, c, dr, dc, step)) continue;
        const target = board.at(nr).at(nc);
        if (!target || target.side !== side) moves.push(Array.of(nr, nc));
      }
    }
  } else if (type === "cung") {
    for (const d of DIRS_ALL) {
      let blockers = 0;
      for (let step = 1; step <= 2; step++) {
        const nr = r + d.at(0) * step;
        const nc = c + d.at(1) * step;
        if (!inBoard(nr, nc)) break;
        const target = board.at(nr).at(nc);
        if (blockers === 0) {
          if (!target) {
            moves.push(Array.of(nr, nc));
          } else {
            if (target.side !== side) moves.push(Array.of(nr, nc));
            blockers = 1;
          }
        } else if (target) {
          if (target.side !== side) moves.push(Array.of(nr, nc));
          break;
        }
      }
    }
  } else if (type === "tot") {
    const dir = side === "top" ? 1 : -1;
    const crossedRiver = is21
      ? (side === "top" ? r >= 11 : r <= 9)
      : (side === "top" ? r >= 5 : r <= 4);
    const steps = Array.of(Array.of(dir, 0));
    if (crossedRiver) steps.push(Array.of(0, -1), Array.of(0, 1));
    for (const s of steps) {
      const nr = r + s.at(0);
      const nc = c + s.at(1);
      if (!inBoard(nr, nc)) continue;
      const target = board.at(nr).at(nc);
      if (!target || target.side !== side) moves.push(Array.of(nr, nc));
    }
  } else if (type === "long") {
    addFlyingMoves(board, r, c, side, DIRS_ORTHO, maxSpan, 3, moves);
    addSlideMoves(board, r, c, side, DIRS_DIAG, 4, moves);
  } else if (type === "sung") {
    for (const d of DIRS_ORTHO) {
      const dr = d.at(0);
      const dc = d.at(1);
      for (let step = 1; step <= 8; step++) {
        const nr = r + dr * step;
        const nc = c + dc * step;
        if (!inBoard(nr, nc)) break;
        if (!board.at(nr).at(nc)) moves.push(Array.of(nr, nc));
        else break;
      }
    }
    addExactScreensCaptureMoves(board, r, c, side, DIRS_ORTHO, 12, 1, moves);
  } else if (type === "than") {
    addSlideMoves(board, r, c, side, DIRS_ALL, maxSpan, moves);
  } else if (type === "kiem") {
    addSlideMoves(board, r, c, side, DIRS_ORTHO, 3, moves);
    addSlideMoves(board, r, c, side, DIRS_DIAG, 1, moves);
  } else if (type === "chim") {
    addSlideMoves(board, r, c, side, DIRS_DIAG, 5, moves);
  } else if (type === "hoang") {
    addSlideMoves(board, r, c, side, DIRS_ALL, 1, moves);
  }
  if (!piece.hidden && piece.promoted) {
    if (type === "tot") {
      addSlideMoves(board, r, c, side, DIRS_ALL, 1, moves);
    } else if (type === "ma") {
      addLeaperMoves(board, r, c, side, KNIGHT_OFFSETS, moves);
      addSlideMoves(board, r, c, side, DIRS_ALL, 3, moves);
    } else if (type === "tuong") {
      addSlideMoves(board, r, c, side, DIRS_DIAG, maxSpan, moves);
    } else if (type === "hau") {
      addLeaperMoves(board, r, c, side, KNIGHT_OFFSETS.concat(JANGGI_ELEPHANT_OFFSETS), moves);
    } else if (type === "tuong_quan") {
      addSlideMoves(board, r, c, side, DIRS_DIAG, 2, moves);
    } else if (type === "cung") {
      addSlideMoves(board, r, c, side, DIRS_ORTHO, maxSpan, moves);
    } else if (type === "phao") {
      addExactScreensCaptureMoves(board, r, c, side, DIRS_ORTHO, maxSpan, 2, moves);
      addSlideMoves(board, r, c, side, DIRS_DIAG, 1, moves);
    } else if (type === "xe") {
      addSlideMoves(board, r, c, side, DIRS_DIAG, maxSpan, moves);
    } else if (type === "long") {
      addSlideMoves(board, r, c, side, DIRS_DIAG, maxSpan, moves);
      addLeaperMoves(board, r, c, side, KNIGHT_OFFSETS.concat(JANGGI_ELEPHANT_OFFSETS), moves);
    } else if (type === "sung") {
      addSlideMoves(board, r, c, side, DIRS_ORTHO, maxSpan, moves);
      addRangeScreensCaptureMoves(board, r, c, side, DIRS_ORTHO, maxSpan, 1, 6, moves);
      addLeaperMoves(board, r, c, side, JANGGI_ELEPHANT_OFFSETS, moves);
    } else if (type === "than") {
      addRangeScreensCaptureMoves(board, r, c, side, DIRS_ALL, maxSpan, 1, 3, moves);
    } else if (type === "kiem") {
      addSlideMoves(board, r, c, side, DIRS_ORTHO, maxSpan, moves);
      addSlideMoves(board, r, c, side, DIRS_DIAG, 3, moves);
    } else if (type === "chim") {
      addSlideMoves(board, r, c, side, DIRS_ORTHO, maxSpan, moves);
      addSlideMoves(board, r, c, side, DIRS_DIAG, 7, moves);
    } else if (type === "hoang") {
      addSlideMoves(board, r, c, side, DIRS_ORTHO, maxSpan, moves);
    }
  }
  const seen = new Set();
  return moves.filter(function (m) {
    const key = m.at(0) + "," + m.at(1);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
function findEmperor(board, side) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = board.at(r).at(c);
      if (p && p.side === side && p.type === "de") return Array.of(r, c);
    }
  }
  return null;
}
function areEmperorsFacing(board) {
  const topEmp = findEmperor(board, "top");
  const botEmp = findEmperor(board, "bot");
  if (!topEmp || !botEmp || topEmp.at(1) !== botEmp.at(1)) return false;
  const col = topEmp.at(1);
  const minR = Math.min(topEmp.at(0), botEmp.at(0)) + 1;
  const maxR = Math.max(topEmp.at(0), botEmp.at(0)) - 1;
  for (let r = minR; r <= maxR; r++) {
    if (board.at(r).at(col)) return false;
  }
  return true;
}
function isInCheck(board, side) {
  const emp = findEmperor(board, side);
  if (!emp) return true;
  if (areEmperorsFacing(board)) return true;
  const er = emp.at(0);
  const ec = emp.at(1);
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = board.at(r).at(c);
      if (!p || p.side === side) continue;
      const attacks = getPseudoMoves(board, r, c);
      if (attacks.some(function (a) { return a.at(0) === er && a.at(1) === ec; })) {
        return true;
      }
    }
  }
  return false;
}
function getValidMoves(board, r, c) {
  const piece = board.at(r).at(c);
  if (!piece) return Array.of();
  const candidates = getPseudoMoves(board, r, c);
  return candidates.filter(function (m) {
    const nr = m.at(0);
    const nc = m.at(1);
    const saved = board.at(nr).at(nc);
    board.at(nr).splice(nc, 1, piece);
    board.at(r).splice(c, 1, null);
    const illegal = isInCheck(board, piece.side);
    board.at(r).splice(c, 1, piece);
    board.at(nr).splice(nc, 1, saved);
    return !illegal;
  });
}
function hasAnyValidMove(board, side) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = board.at(r).at(c);
      if (p && p.side === side && getValidMoves(board, r, c).length > 0) return true;
    }
  }
  return false;
}
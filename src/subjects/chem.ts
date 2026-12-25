import type { SubjectConfig } from './types'

export const chem: SubjectConfig = {
  id: 'chem', name: 'Hóa học 12', shortLabel: 'Hóa 12', status: 'active',
  accentToken: '--subject-chem',
  referenceSheet: {
    title: 'Bảng Nguyên Tử Khối & Quy ước đề',
    constants: 'H=1 C=12 N=14 O=16 Na=23 Mg=24 Al=27 P=31 S=32 Cl=35,5 K=39 Ca=40 Fe=56 Cu=64 Zn=65 Ag=108 Ba=137'.split(' '),
    notes: ['s: rắn, l: lỏng, g: khí, aq: dung dịch nước.', 'Làm tròn theo yêu cầu của từng câu.'],
  },
  games: [
    { id: 'boss', label: 'Đánh Boss', title: 'Đánh Boss Theo Phase', description: 'Chinh phục cả đề HSG hoặc chọn từng phần để luyện riêng.' },
    { id: 'detective', label: 'Thám Tử', title: 'Thám Tử Phòng Lab', description: 'Đọc phổ, chọn thuốc thử và tìm tên chất trong lọ mất nhãn.' },
    { id: 'impostor', label: 'Kẻ Mạo Danh', title: 'Tìm Kẻ Mạo Danh', description: 'Đóng vai giám khảo, khoanh lỗi sai và sửa lại lời giải.' },
    { id: 'domino', label: 'Domino', title: 'Domino Chuỗi Phản Ứng', description: 'Chọn tác nhân, tránh bẫy và nối từng mắt xích phản ứng.' },
    { id: 'memory', label: 'Phản Xạ', title: 'Phản Xạ Chớp Nhoáng', description: 'Lật thẻ 3D ghép màu kết tủa, phức chất, ngọn lửa và tên IUPAC trong 60–90 giây.' },
    { id: 'electrochem', label: 'Pin & Điện Phân', title: 'Kỹ Sư Pin Điện & Điện Phân', description: 'Lắp pin Galvani, kiểm tra chiều electron, tính E°pin và sắp xếp thứ tự điện phân.' },
    { id: 'equilibrium', label: 'Cân Bằng', title: 'Cần Gạt Cân Bằng', description: 'Phản xạ 6 giây gạt chiều chuyển dịch Le Chatelier để giữ ổn định lò phản ứng.' },
  ],
}

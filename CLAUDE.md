# Cáo Giữ Đèn

Game treo máy (idle) chạy trên trình duyệt, giao diện tiếng Việt. Trả lời người dùng bằng tiếng Việt.

- Chơi: https://gnad-nos.github.io/cao-giu-den/
- Mã nguồn: https://github.com/Gnad-Nos/cao-giu-den

For any game-development task, load the `router` skill first and follow the skill it points to.

## Bắt đầu ở máy khác

```bash
git clone https://github.com/Gnad-Nos/cao-giu-den.git
```

Không cần cài gói nào. Mở thẳng `index.html`, hoặc chạy `python3 -m http.server 8765 --bind 127.0.0.1`.
Skill `router` thuộc plugin gamedev; máy mới cần cài một lần (thiếu plugin vẫn sửa game được):

```bash
claude plugin marketplace add gamedev-skills/awesome-gamedev-agent-skills
claude plugin install gamedev@awesome-gamedev-agent-skills
```

## Cấu trúc

- `index.html`: toàn bộ game, không build, không thư viện ngoài.
  - `<script id="core">`: luật chơi thuần, **không đụng DOM**. `test.js` tách riêng khối này ra để chạy.
  - `<script>` thứ hai: lưu/tải, giao diện (`render`), vẽ canvas (`draw`).
- `test.js`: kiểm tra luật và giả lập nhiều giờ chơi. Chạy `node test.js`, phải in `OK`.

## Quy ước quan trọng

- Core báo sự kiện ra ngoài qua `emit(type, data)`; giao diện nhận ở `onEvent`.
- Chỉ có một đường chạy thời gian: `tick` → `advance` → `step`. Lúc đang mở, tab ẩn và lúc vắng (tối đa 8 giờ) đều dùng chung, đừng viết công thức offline riêng.
- Bản lưu nằm ở localStorage, khóa `cao-giu-den`, theo từng trình duyệt và từng địa chỉ; không tự đồng bộ. Người chơi chuyển máy bằng mã ở nút "Bản lưu". Đừng đổi khóa này.
- Thêm trường mới vào `newGame()`. Mọi bản lưu (tải lại trang hoặc nhập mã) đều đi qua `restore()`: số và bật/tắt được xử lý tự động, còn đối tượng hoặc chuỗi mới phải thêm kiểm tra ở đó, nếu không sẽ bị mất khi tải lại. Mã có thể do người lạ gửi, đừng ghép dữ liệu chưa kiểm tra vào HTML. Trường cần giữ qua tái sinh thì chép thêm trong `rebirth()`.
- `render()` chạy 10 lần mỗi giây: cập nhật HTML qua `set()` để không vẽ lại thứ không đổi.

## Cân bằng

Sức cáo mỗi ải phải tăng chậm hơn máu quái (1.17 mỗi ải), nếu không game sẽ lạm phát tới tràn số. Các số liên quan: `grow` của nâng cấp (1.3), sức trang bị (1.1 mỗi ải), vàng (1.16 mỗi ải). Đổi số nào cũng chạy `node test.js` và xem bảng tiến độ in ra.
Nhịp hiện tại: mở tái sinh (ải 30) trong khoảng 15 phút đầu, 8 giờ không tái sinh tới khoảng ải 350.

## Đưa lên mạng

GitHub Pages phát từ nhánh `main`, thư mục gốc. Push lên `main` là trang tự cập nhật sau khoảng một phút.

## Ý tưởng chưa làm

- Âm thanh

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

- `index.html`: luật chơi và giao diện, không build.
  - `<script id="core">`: luật chơi thuần, **không đụng DOM**. `test.js` tách riêng khối này ra để chạy.
  - `<script>` thứ hai: lưu/tải, giao diện (`render`), vẽ canvas (`draw`).
- `account.js`: đăng nhập và lưu ván theo tài khoản. Hỏng hoặc mất mạng thì game vẫn chạy và lưu trên máy.
- `vendor/supabase.js`: thư viện Supabase, chép từ repo `hsk`, chỉ tải khi cần đăng nhập.
- `supabase/schema.sql`: bảng `game_saves` và luật truy cập. Đổi luật thì chạy trên Supabase và sửa file này cho khớp; push không tự cập nhật.
- `test.js`: kiểm tra luật và giả lập nhiều giờ chơi. Chạy `node test.js`, phải in `OK`.

## Quy ước quan trọng

- Core báo sự kiện ra ngoài qua `emit(type, data)`; giao diện nhận ở `onEvent`.
- Chỉ có một đường chạy thời gian: `tick` → `advance` → `step`. Lúc đang mở, tab ẩn và lúc vắng (tối đa 8 giờ) đều dùng chung, đừng viết công thức offline riêng.
- Bản lưu nằm ở localStorage, khóa `cao-giu-den`, theo từng trình duyệt. Đăng nhập thì ván lưu thêm trên tài khoản; không đăng nhập thì chuyển máy bằng mã ở nút "Bản lưu". Đừng đổi khóa này.
- Thêm trường mới vào `newGame()`. Mọi bản lưu (tải lại trang hoặc nhập mã) đều đi qua `restore()`: số và bật/tắt được xử lý tự động, còn đối tượng hoặc chuỗi mới phải thêm kiểm tra ở đó, nếu không sẽ bị mất khi tải lại. Mã có thể do người lạ gửi, đừng ghép dữ liệu chưa kiểm tra vào HTML. Trường cần giữ qua tái sinh thì chép thêm trong `rebirth()`.
- `render()` chạy 10 lần mỗi giây: cập nhật HTML qua `set()` để không vẽ lại thứ không đổi.

## Tài khoản

- Game có **dự án Supabase riêng**, không dính tới dự án `hsk`: tài khoản, dữ liệu và cài đặt đều tách. Địa chỉ và khóa publishable điền ở đầu `account.js`; để trống thì nút đăng nhập ẩn đi.
- Ai cũng tự tạo tài khoản bằng email và mật khẩu, không cần mời. Dự án phải để **Confirm email tắt** (Authentication > Sign In / Providers > Email), mật khẩu tối thiểu 8 ký tự. Đừng tắt mục này bên dự án `hsk`: danh sách mời ở đó dựa vào nó.
- Vì không xác nhận email nên ai cũng đăng ký được bằng email của người khác: đừng dùng email để cấp quyền gì. Quên mật khẩu chưa tự lấy lại được, muốn có thì phải nối dịch vụ gửi email (SMTP) vào Supabase.
- Web HSK cùng địa chỉ `gnad-nos.github.io` nên chung localStorage. Phiên đăng nhập của game dùng khóa riêng `cao-giu-den-auth`, đừng đổi về tên mặc định `sb-…-auth-token` vì web HSK tự tìm khóa dạng đó.
- Mỗi tài khoản một ván. `sync()` chạy lúc mở game, mỗi phút, và khi ẩn hoặc hiện tab: ván đi xa hơn thắng, theo `ahead()` trong core (`era`, tinh hoa, ải xa nhất, cấp, kinh nghiệm). `era` tăng khi người chơi tự xóa hoặc nhập mã, để ván cũ trên tài khoản không sống lại.
- `owner` trong bản lưu là mã tài khoản của ván trên máy: đổi tài khoản thì không trộn ván hai người. Đăng xuất chỉ xóa ván trên máy khi đã lưu xong.
- Repo công khai: chỉ khóa publishable được nằm trong code. Không ghi email, mật khẩu, khóa secret.
- Thử trên máy: chép web sang thư mục tạm, đổi `SUPABASE_URL` trong `account.js` sang một server nhỏ trả lời giống Supabase. Không đưa bản đã đổi lên repo.

## Cân bằng

Sức cáo mỗi ải phải tăng chậm hơn máu quái (1.17 mỗi ải), nếu không game sẽ lạm phát tới tràn số. Các số liên quan: `grow` của nâng cấp (1.3), sức trang bị (1.1 mỗi ải), vàng (1.16 mỗi ải). Đổi số nào cũng chạy `node test.js` và xem bảng tiến độ in ra.
Nhịp hiện tại: mở tái sinh (ải 30) trong khoảng 15 phút đầu, 8 giờ không tái sinh tới khoảng ải 350.

## Đưa lên mạng

GitHub Pages phát từ nhánh `main`, thư mục gốc. Push lên `main` là trang tự cập nhật sau khoảng một phút.

## Ý tưởng chưa làm

- Âm thanh

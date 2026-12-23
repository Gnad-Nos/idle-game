# Đội Giữ Đèn

Game treo máy (idle) chạy trên trình duyệt, có tiếng Việt, Anh, Trung giản thể, Hàn, Nhật. Trả lời người dùng bằng tiếng Việt.

- Chơi: https://gnad-nos.github.io/idle-game/
- Mã nguồn: https://github.com/Gnad-Nos/idle-game

For any game-development task, load the `router` skill first and follow the skill it points to.

## Bắt đầu ở máy khác

```bash
git clone https://github.com/Gnad-Nos/idle-game.git
```

Không cần cài gói nào. Mở thẳng `index.html`, hoặc chạy `python3 -m http.server 8765 --bind 127.0.0.1`.
Skill `router` thuộc plugin gamedev; máy mới cần cài một lần (thiếu plugin vẫn sửa game được):

```bash
claude plugin marketplace add gamedev-skills/awesome-gamedev-agent-skills
claude plugin install gamedev@awesome-gamedev-agent-skills
```

## Trong game có gì

- **Đội hình** tối đa 10 ô: mở sẵn 5, còn lại mở khi có nhân vật đạt cấp trong `SLOT_LV` (tính kỷ lục `topLv`). Tự đánh, tự tung kỹ năng.
- **6 chủng tộc** (`RACES`): chỉ số gốc và một kỹ năng riêng (`cast()`). Mỗi chủng tộc có 4 nhân vật theo 4 phẩm, tên ở `NAMES`, ngoại hình ở `LOOKS` trong `sprites.js`.
- **Cấp và kinh nghiệm riêng từng nhân vật** (`hlv`, `hxp`, `gainXp()`). Chỉ người trong đội được kinh nghiệm: ra đòn kết liễu được gấp 3, đang gục được một nửa. Người mới từ cấp 1 đuổi kịp rất nhanh vì kinh nghiệm mỗi ải tăng theo cấp số nhân.
- **Quay thưởng** (`pull()`) bằng ngọc kiếm trong game, không có tiền thật. Tỉ lệ `TRATE` hiện công khai; chắc chắn Sử thi sau 10 lượt, Huyền thoại sau 60. Trùng thì lên sao.
- **Trang bị** 6 vị trí (`SLOTS`), 6 phẩm màu (`RARITY`), dòng phụ ngẫu nhiên (`AFFIX`). Gắn với **từng nhân vật** (`gear[mã nhân vật]`), rời đội vẫn giữ. `equipBest()` (nút Mặc đồ tốt nhất, và `autoTeam()`) đổi được đồ với người ngoài đội. Túi 40 món, đầy thì tự bán món rẻ nhất.
- **Quái** (`MONSTERS`): 10 loài, mỗi loài có hệ số máu, công, nhịp đánh và có thể có cách đánh riêng (`trait`, xử lý trong `step()`), hình ở `drawMonster()`. **Vùng** (`ZONES`): mỗi 10 ải một vùng, 7 vùng rồi lặp lại, mỗi vùng 3 loài và một trùm riêng. Quái thường có 6% là tinh anh (★), 2% là Rương chạy.
- Nâng cấp bằng vàng, thú cưng rơi từ trùm, tái sinh. Tái sinh chỉ đưa cấp, ải, vàng, nâng cấp về đầu.

## Cấu trúc

- `index.html`: luật chơi và giao diện, không build.
  - `<script id="core">`: luật chơi thuần, **không đụng DOM**. `test.js` tách riêng khối này ra để chạy.
  - `<script>` thứ hai: lưu/tải, giao diện (`render`), vẽ canvas (`draw`).
- `sprites.js`: nhân vật pixel dựng bằng code, không có file ảnh. `LOOKS` là tóc, màu, mũ, vũ khí của từng người; `heroGrid()` dựng lưới màu (không đụng DOM), `heroSprite()` nhớ kết quả theo nhịp thở và độ vung tay. `petGrid()` là 4 thú cưng, dùng chung bộ cọ `brushes()`. `pixelate()` biến quái (`drawMonster()` vẽ nét trơn) thành pixel cho cùng kiểu. Cảnh vẽ theo tọa độ 560x300 trên khung 1120x600.
- `scenes.js`: phong cảnh pixel vẽ bằng code, `SCENES` cùng thứ tự và cùng số lượng với `ZONES` (thêm vùng thì thêm cảnh). `paint()` vẽ phần đứng yên một lần rồi nhớ; `mist` là sương hoặc mây trôi, `bits` là hạt bay, `live()` là chỗ nhấp nháy. Hết 7 vùng thì lặp lại với màu trời khác (`ROUND_TINT`). Đội đứng từ hàng 226 trở xuống, tên quái ở khoảng x 440: đừng đặt chi tiết sáng ở đó.
- `lang.js`: bảng dịch `WORDS`, chọn tiếng `LANG`, hàm `T()`. Phải tải trước `account.js` và giao diện.
- `account.js`: đăng nhập và lưu ván theo tài khoản. Hỏng hoặc mất mạng thì game vẫn chạy và lưu trên máy.
- `vendor/supabase.js`: thư viện Supabase, chép từ repo `hsk`, chỉ tải khi cần đăng nhập.
- `supabase/schema.sql`: bảng `game_saves` và luật truy cập. Đổi luật thì chạy trên Supabase và sửa file này cho khớp; push không tự cập nhật.
- `test.js`: kiểm tra luật và giả lập nhiều giờ chơi. Chạy `node test.js`, phải in `OK`.

## Quy ước quan trọng

- Core báo sự kiện ra ngoài qua `emit(type, data)`; giao diện nhận ở `onEvent`.
- Chỉ có một đường chạy thời gian: `tick` → `advance` → `step`. Lúc đang mở, tab ẩn và lúc vắng (tối đa 8 giờ) đều dùng chung, đừng viết công thức offline riêng.
- Bản lưu nằm ở localStorage, khóa `cao-giu-den`, theo từng trình duyệt. Đăng nhập thì ván lưu thêm trên tài khoản; không đăng nhập thì chuyển máy bằng mã ở nút "Bản lưu". Đừng đổi khóa này.
- `s.b` là trận đang đánh dở, không lưu. Đổi gì ảnh hưởng chỉ số thì gọi `changed(s)`, vì `teamStats()` nhớ kết quả.
- Mã nhân vật là `chủng tộc * 4 + phẩm`, bản lưu dùng số thứ tự của `SLOTS`, `RARITY`, `AFFIX`, `RACES`: **chỉ thêm vào cuối, không đổi thứ tự**.
- Ghi bản lưu qua `pack()` (món đồ thành chuỗi hệ 36, `packItem()`): Supabase giới hạn 8000 ký tự mỗi ván, `test.js` kiểm tra trường hợp lớn nhất.
- Bản lưu `v: 1` là thời nhân vật còn là con cáo; `v: 2` là thời cả đội chung cấp và đồ gắn với ô. `restore()` tự chuyển cả hai sang `v: 3`, bản gốc cất ở khóa `cao-giu-den-v1`, `cao-giu-den-v2`. Khóa giữ tên cũ để không mất ván của người chơi.
- Thêm trường mới vào `newGame()`. Mọi bản lưu (tải lại trang hoặc nhập mã) đều đi qua `restore()`: số và bật/tắt được xử lý tự động, còn đối tượng hoặc chuỗi mới phải thêm kiểm tra ở đó, nếu không sẽ bị mất khi tải lại. Mã có thể do người lạ gửi, đừng ghép dữ liệu chưa kiểm tra vào HTML. Tái sinh giữ mọi trường, trừ những trường liệt kê trong `rebirth()`.
- `render()` chạy 10 lần mỗi giây: cập nhật HTML qua `set()` để không vẽ lại thứ không đổi. Cấp và thanh kinh nghiệm đổi liên tục nên cập nhật tại chỗ bằng `paintXp()`, đừng đưa vào chuỗi HTML của `set()`: nút bị dựng lại giữa lúc bấm sẽ mất cú bấm.

## Ngôn ngữ

- Câu tiếng Việt trong code là khóa dịch. Chữ nào hiện ra cho người chơi cũng phải qua `T('Cấp {0}', n)`, số điền vào `{0}`, đừng ghép câu bằng `${}`. Mỗi câu một dòng trong `WORDS`, đủ các tiếng. Tên trong core (`RACES`, `NAMES`, `MONSTERS`…) để tiếng Việt, giao diện gọi `T()` khi hiện.
- Chữ có sẵn trong HTML được dịch một lần lúc mở trang; `paint()` trong `account.js` tự dịch câu nhận vào.
- Đổi câu tiếng Việt thì phải đổi cả khóa trong `lang.js`. `node test.js` báo câu thiếu, thừa, sai chỗ điền số.
- Thêm tiếng: thêm vào **cuối** `LANGS` và thêm một cột ở mọi dòng.
- Tiếng đã chọn nằm ở khóa `cao-giu-den-lang`, theo từng trình duyệt, không theo tài khoản. Chưa chọn thì theo trình duyệt, không có thì tiếng Anh; ai đã có ván từ trước thì giữ tiếng Việt.
- Tên nhân vật tiếng Anh nên tối đa khoảng 7 chữ, dài hơn dễ bị ngắt dòng trên điện thoại.

## Tài khoản

- Game có **dự án Supabase riêng**, không dính tới dự án `hsk`: tài khoản, dữ liệu và cài đặt đều tách. Địa chỉ và khóa publishable điền ở đầu `account.js`; để trống thì nút đăng nhập ẩn đi.
- Ai cũng tự tạo tài khoản bằng email và mật khẩu, không cần mời. Dự án phải để **Confirm email tắt** (Authentication > Sign In / Providers > Email), mật khẩu tối thiểu 8 ký tự. Đừng tắt mục này bên dự án `hsk`: danh sách mời ở đó dựa vào nó.
- Vì không xác nhận email nên ai cũng đăng ký được bằng email của người khác: đừng dùng email để cấp quyền gì. Quên mật khẩu chưa tự lấy lại được, muốn có thì phải nối dịch vụ gửi email (SMTP) vào Supabase.
- Web HSK cùng địa chỉ `gnad-nos.github.io` nên chung localStorage. Phiên đăng nhập của game dùng khóa riêng `cao-giu-den-auth`, đừng đổi về tên mặc định `sb-…-auth-token` vì web HSK tự tìm khóa dạng đó.
- Mỗi tài khoản một ván. `sync()` chạy lúc mở game, mỗi phút, và khi ẩn hoặc hiện tab: ván đi xa hơn thắng, theo `ahead()` trong core (`era`, tinh hoa, ải xa nhất, cấp cao nhất, tổng cấp, tổng kinh nghiệm). `era` tăng khi người chơi tự xóa hoặc nhập mã, để ván cũ trên tài khoản không sống lại.
- `owner` trong bản lưu là mã tài khoản của ván trên máy: đổi tài khoản thì không trộn ván hai người. Đăng xuất chỉ xóa ván trên máy khi đã lưu xong.
- Repo công khai: chỉ khóa publishable được nằm trong code. Không ghi email, mật khẩu, khóa secret.
- Thử trên máy: chép web sang thư mục tạm, đổi `SUPABASE_URL` trong `account.js` sang một server nhỏ trả lời giống Supabase. Không đưa bản đã đổi lên repo.

## Cân bằng

Sức đội mỗi ải phải tăng chậm hơn máu quái (1.17 mỗi ải), nếu không game sẽ lạm phát tới tràn số. Các số liên quan: `grow` của nâng cấp (1.3), `GEAR_GROW` của trang bị (1.07 mỗi ải), vàng (1.16 mỗi ải). Trang bị tăng càng nhanh thì phẩm màu càng mất ý nghĩa. Đổi số nào cũng chạy `node test.js` và xem bảng tiến độ in ra.
Trận quá 30 giây thì quái mạnh dần, để loài hồi máu không làm trận kéo dài mãi. Hệ số trung bình của các loài trong một vùng nên quanh 1.
Nhịp hiện tại: ô thứ 6 mở trong 5 phút đầu, tái sinh mở (ải 30) khoảng 6 phút, 8 giờ không tái sinh tới khoảng ải 170 với 25 lượt quay.

## Đưa lên mạng

`build.sh` gom đúng các file người chơi cần vào `dist/` (không đưa ghi chú, test, schema lên). Thêm file mới cho game thì thêm vào `build.sh`. Đang chuyển sang Cloudflare Pages: Build command `sh build.sh`, Build output directory `dist`.

GitHub Pages phát từ nhánh `main`, thư mục gốc. Push lên `main` là trang tự cập nhật sau khoảng một phút.

## Ý tưởng chưa làm

- Âm thanh
- Thưởng khi đội có nhiều người cùng chủng tộc

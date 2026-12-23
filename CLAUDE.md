# Nostern

Tên cũ là Đội Giữ Đèn. Tên mới (Nos + lantern) giữ nguyên ở mọi thứ tiếng, không dịch; các khóa lưu `cao-giu-den…` giữ tên cũ để không mất ván của người chơi. Logo là `LOGO` trong `icons.js`.

Game treo máy (idle) chạy trên trình duyệt, có tiếng Việt, Anh, Trung giản thể, Hàn, Nhật. Trả lời người dùng bằng tiếng Việt.

- Chơi: https://gnad-nos.github.io/idle-game/
- Mã nguồn: https://github.com/Gnad-Nos/idle-game

For any game-development task, load the `router` skill first and follow the skill it points to.

## Đang làm dở (ghi ngày 2026-12-23)

Xong mục nào thì xóa mục đó.

1. **Giao diện mới, tên Nostern và logo đã làm xong, nằm ở nhánh `nostern`, chưa gộp vào `main`.** Máy khác clone xong thì chạy `git switch nostern`. Chủ repo muốn xem trước: chỉ gộp vào `main` và push khi được bảo, vì `main` là bản người chơi thấy.
2. **Sau khi gộp vào `main` và push:** kiểm tra trang Cloudflare không còn mở được `CLAUDE.md`, `test.js`, `supabase/schema.sql` (lần kiểm tra gần nhất vẫn mở được vì `wrangler.jsonc` chưa lên), và trang GitHub Pages chạy bản mới.
3. **Chuyển repo sang riêng tư**, theo đúng thứ tự: trang Cloudflare chạy ổn → người chơi đăng nhập ở địa chỉ mới để mang ván sang (localStorage không theo sang địa chỉ khác) → chủ repo đồng ý rõ ràng → mới đổi. Repo riêng tư thì GitHub Pages gói miễn phí ngừng chạy; nhớ sửa link chơi ở đầu file này.
4. **Chưa kiểm tra:** điện thoại thật, đăng nhập bằng tài khoản thật với giao diện mới.

Lỗi giao diện nhỏ còn lại:

- Nâng cấp: chưa đủ vàng thì cả bốn nút đều xám; nên ghi "còn thiếu …" ở món sẽ mua kế tiếp, như nút Quay 10.
- Biểu tượng đèn của Lửa đèn chìm viền trên nền tối.
- Túi đồ: con số "+114%" chưa giải thích là so với món yếu nhất đang mặc.
- Hộp nhân vật trên điện thoại dài, phần Đổi người nằm sát đáy.
- Bộ sưu tập nhiều ô xám khi chưa có nhiều người.

Đã nhờ chấm độc lập 11 lượt so với Mobbin: 8,0 tới 8,5, bốn lượt cuối đều 8,4. Mobbin gần như không có màn hình game tương tự nên điểm chỉ để tham khảo; chủ repo đã dừng mục tiêu 9/10, đừng tự chấm tiếp.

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
- **Quay thưởng** (`pull()`) bằng ngọc kiếm trong game, không có tiền thật. Tỉ lệ `TRATE` hiện công khai; chắc chắn Sử thi sau 10 lượt, Huyền thoại sau 60. Trùng thì lên sao: mỗi sao thêm 15% công và máu, tối đa 10 sao, đủ rồi thì đổi thành ngọc.
- **Trang bị** 6 vị trí (`SLOTS`), 6 phẩm màu (`RARITY`), dòng phụ ngẫu nhiên (`AFFIX`). Gắn với **từng nhân vật** (`gear[mã nhân vật]`), rời đội vẫn giữ. `equipBest()` (nút Mặc đồ tốt nhất, và `autoTeam()`) đổi được đồ với người ngoài đội. Túi 40 món, đầy thì tự bán món rẻ nhất.
- **Quái** (`MONSTERS`): 10 loài, mỗi loài có hệ số máu, công, nhịp đánh và có thể có cách đánh riêng (`trait`, xử lý trong `step()`), hình ở `drawMonster()`. **Vùng** (`ZONES`): mỗi 10 ải một vùng, 7 vùng rồi lặp lại, mỗi vùng 3 loài và một trùm riêng. Quái thường có 6% là tinh anh (★), 2% là Rương chạy.
- Nâng cấp bằng vàng, thú cưng rơi từ trùm, tái sinh. Tái sinh chỉ đưa cấp, ải, vàng, nâng cấp về đầu.

## Cấu trúc

- `index.html`: luật chơi và giao diện, không build.
  - `<script id="core">`: luật chơi thuần, **không đụng DOM**. `test.js` tách riêng khối này ra để chạy.
  - `<script>` thứ hai: lưu/tải, giao diện (`render`), vẽ canvas (`draw`).
- `sprites.js`: nhân vật pixel dựng bằng code, không có file ảnh. `LOOKS` là tóc, màu, mũ, vũ khí của từng người; `heroGrid()` dựng lưới màu (không đụng DOM), `heroSprite()` nhớ kết quả theo nhịp thở và độ vung tay. `petGrid()` là 4 thú cưng, dùng chung bộ cọ `brushes()`. `pixelate()` biến quái (`drawMonster()` vẽ nét trơn) thành pixel cho cùng kiểu. Cảnh vẽ theo tọa độ 560x300 trên khung 1120x600.
- `icons.js`: biểu tượng pixel 12x12 vẽ bằng chữ (`ICONS`), dùng `icon('coin')`. Không dùng emoji trên giao diện: emoji trong câu chữ được `pix()` đổi sang biểu tượng, thêm emoji mới thì thêm vào `EMOJI`.
- `scenes.js`: phong cảnh pixel vẽ bằng code, `SCENES` cùng thứ tự và cùng số lượng với `ZONES` (thêm vùng thì thêm cảnh). `paint()` vẽ phần đứng yên một lần rồi nhớ; `mist` là sương hoặc mây trôi, `bits` là hạt bay, `live()` là chỗ nhấp nháy. Hết 7 vùng thì lặp lại với màu trời khác (`ROUND_TINT`). Đội đứng từ hàng 226 trở xuống, tên quái ở khoảng x 440: đừng đặt chi tiết sáng ở đó.
- `lang.js`: bảng dịch `WORDS`, chọn tiếng `LANG`, hàm `T()`. Phải tải trước `account.js` và giao diện.
- `account.js`: đăng nhập và lưu ván theo tài khoản. Hỏng hoặc mất mạng thì game vẫn chạy và lưu trên máy.
- `vendor/supabase.js`: thư viện Supabase, chép từ repo `hsk`, chỉ tải khi cần đăng nhập.
- `supabase/schema.sql`: bảng `game_saves` và luật truy cập. Đổi luật thì chạy trên Supabase và sửa file này cho khớp; push không tự cập nhật.
- `test.js`: kiểm tra luật, bảng dịch và giả lập nhiều giờ chơi. Chạy `node test.js`, phải in `OK`. Không kiểm tra giao diện: sửa giao diện thì mở trình duyệt xem ở 1440x900, 1280x720, 1024x700, 1920x1080, 375x812, 360x740 và thử cả tiếng Anh. Thử ở `http://thu.localhost:8765/` để không đụng ván thật ở `localhost:8765`.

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

## Giao diện

- Khung pixel vẽ bằng 4 bóng đổ, màu khung là biến `--f`; không bo góc. Nút: `.btn` (vàng, việc chính, mỗi màn tối đa một), `.btn.alt` (phụ), `.btn.risk` (xóa). Màu phẩm nhân vật là lớp `h0`–`h3`, phẩm đồ là `b0`–`b5`.
- Máy tính: cảnh bên trái, bảng bên phải tự cuộn. Từ 900px trở xuống: một cột, thanh tab nằm dưới cùng, hộp thoại trượt lên từ dưới. Trang không cuộn, chỉ bảng cuộn.
- `goal()` xếp việc nên làm ngay (xếp đội, quay, tái sinh) lên đầu, dưới là các mốc kế tiếp; điện thoại chỉ hiện việc gấp. Trên điện thoại, đường ải và thẻ gợi ý chỉ hiện ở tab Đội, cuộn xuống thì thu lại (`slim()`).
- Quái vẽ bằng `shape()`, `blob()`, `poly()`, `limb()` để tự có viền và sáng tối giống nhân vật; `oval`, `line`, `tri` chỉ cho chi tiết nhỏ. Trùm dùng lại hình của loài, thêm áo choàng và vương miện (`CROWN`).
- Số lớn và số sát thương dùng chữ số pixel (`GLYPHS` trong `icons.js`): `num(fmt(n))` trong HTML, `drawNum()` trên cảnh. Ký tự chưa có hình thì tự hiện chữ thường.
- Chữ pixel (tên quái, dải thông báo, tiêu đề lớn) dựng từ phông của máy, không cần file phông: `drawText()` trên cảnh, `title()` trong HTML. Chữ phải cao ít nhất 17 ô, thấp hơn thì dấu hỏi trông như dấu huyền; tiêu đề mục nhỏ để chữ thường.
- Hạ trùm: core nghỉ `b.rest` giây (2,2) trước khi ra quái mới, cảnh hiện `drawWin()` ở chỗ trùm vừa đứng và cả đội nhảy mừng.
- Bộ sưu tập trên màn rộng: tên chủng tộc nằm ở hàng đầu (`.kin`), mỗi cột một chủng tộc; điện thoại ghi trong từng ô.
- Nút Quay tiếp chỉ bấm được khi thẻ cuối đã lật.
- Màn từ 1700px: bảng bên phải phóng 1.15 lần (`zoom`), cột 621px; đổi bề rộng bảng thì đổi cả `header`.
- `better(it)` trả về phần mạnh hơn món yếu nhất đang mặc, túi đồ hiện con số đó thay cho cấp.
- Mục vừa mở thì thẻ gợi ý mời xem (`TAB_NOTE`) và tab có chấm đỏ (`.fresh`), không hiện dải chữ. Trên điện thoại, cảnh thu thấp thì ẩn công tắc Tự tiến ải để tên quái có chỗ.
- Tab hiện dần theo `OPEN_AT` (ải xa nhất từng tới, `top`); đã tái sinh thì hiện hết. 5 lượt quay đầu đời toàn người mới và có ít nhất một người Hiếm (`pull()`), câu trên thẻ gợi ý hứa đúng như vậy: đổi một bên thì đổi cả hai.
- Thẻ quay lật lần lượt từ thường tới quý bằng CSS (`--wait`), chạm vào thì lật hết ngay (`.skip`).
- Người mới: thẻ gợi ý mời quay 5 người bằng một lần bấm (`data-go="first"`), `#howto` ghi ba bước đầu, ẩn khi đã hạ trùm ải 10. Nhật ký còn dưới 4 dòng thì ẩn, thẻ gợi ý trải hết bề ngang (`.quiet`).
- Nhật ký giữ 6 dòng, bỏ dòng trùng liền nhau; trên máy tính dòng không vừa khung thì ẩn hẳn. `.feed` là container: thẻ và nhật ký đổi cỡ theo chiều cao còn lại (`@container feed`), không theo màn hình.
- Số sát thương chỉ có hai chỗ (`lane`): bên trái quái và dưới chân, để không che quái. Tên kỹ năng và chữ lên cấp dùng chung một chỗ, mỗi lúc một dòng.
- Món mua kế ở Nâng cấp được tô nền vàng tại chỗ, đừng đưa lên đầu danh sách: thứ tự đổi liên tục làm bấm nhầm.
- Bài úp dùng viền trung tính, không để lộ phẩm trước khi lật.
- Màn nhận thưởng (vắng mặt, tái sinh) dùng chung `glory()`; sang vùng mới hiện dải chữ bằng `banner()`, tự bỏ khi trùm ra hoặc đội đã đi qua.
- Chữ trong cảnh lấy cỡ tối thiểu từ `small` (12px thật trên màn hình), đừng ghi cỡ cứng.
- Hỏi lại trước việc không hoàn tác được: `await ask(câu, chữ trên nút)`, không dùng `confirm()`. Cài đặt (ngôn ngữ, mã bản lưu, xóa tiến độ) nằm trong hộp `savebox`.
- Chữ nhỏ nhất 12px, tương phản tối thiểu 4.5. Cảnh cắt bớt rìa hai bên khi khung cao: nhân vật và quái phải nằm trong khoảng x 40–505.
- Thêm vùng thì thêm màu nền vào `ZONE_TINT`.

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

`build.sh` gom đúng các file người chơi cần vào `dist/` (không đưa ghi chú, test, schema lên). Thêm file mới cho game thì thêm vào `build.sh`.

Đang chuyển sang Cloudflare Workers, dự án `idle-game`: push lên `main` thì Cloudflare tự chạy `npx wrangler deploy`, cấu hình ở `wrangler.jsonc` (chạy `build.sh` rồi chỉ đưa `dist/` lên). Thử trước, không đưa lên: `npx wrangler deploy --dry-run`. Đừng xóa `wrangler.jsonc`: thiếu nó Cloudflare tự đưa cả repo lên mạng. Nhánh khác `main` thì Cloudflare chạy `npx wrangler preview` để dựng trang xem trước riêng, lệnh này cần mục `previews` trong `wrangler.jsonc`.

GitHub Pages phát từ nhánh `main`, thư mục gốc. Push lên `main` là trang tự cập nhật sau khoảng một phút.

## Ý tưởng chưa làm

- Âm thanh
- Thưởng khi đội có nhiều người cùng chủng tộc

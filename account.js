// Đăng nhập bằng Google hoặc email và lưu ván chơi theo tài khoản, trên dự án Supabase riêng của game.
// Thiếu một trong hai giá trị thì nút đăng nhập ẩn đi. Cả hai được phép công khai: quyền do luật trong supabase/schema.sql quyết định.
// KHÔNG BAO GIỜ dán khóa "secret" / "service_role" vào đây, repo này ai cũng đọc được.
const SUPABASE_URL = 'https://woeajaanylbrgebydxlv.supabase.co';
const SUPABASE_KEY = 'sb_publishable_8j0R80bZtcy40FhWE9SNgQ_QJ_6_oVY';

const AUTH_KEY = 'cao-giu-den-auth'; // tên riêng, vì web HSK cùng địa chỉ và tự tìm khóa dạng sb-…-auth-token
let sb = null, user = null, syncing = null;
const LOGIN_ERRORS = {
  invalid_credentials: 'Email hoặc mật khẩu không đúng.',
  email_not_confirmed: 'Tài khoản này chưa xác nhận email.',
  user_already_exists: 'Email này đã có tài khoản. Hãy bấm Đăng nhập.',
  email_exists: 'Email này đã có tài khoản. Hãy bấm Đăng nhập.',
  weak_password: 'Mật khẩu quá yếu. Hãy dùng ít nhất 8 ký tự, có cả chữ và số.',
  email_address_invalid: 'Email không hợp lệ.',
  signup_disabled: 'Game đang tạm ngừng nhận tài khoản mới.',
  over_request_rate_limit: 'Bạn thử nhiều lần quá. Hãy đợi vài phút rồi thử lại.',
};
const hasSession = () => { try { return localStorage.getItem(AUTH_KEY) !== null; } catch { return false; } };

function paint(msg, ...args) { // msg là câu tiếng Việt, dịch ở đây
  const label = user ? user.email.split('@')[0] : T('Đăng nhập');
  $('account').innerHTML = icon(user ? 'cloud' : 'user') + '<span></span>';
  $('account').lastChild.textContent = label; $('account').setAttribute('aria-label', label);
  $('loginform').hidden = !!user; $('signedin').hidden = !user;
  $('email').textContent = user?.email ?? '';
  if (msg !== undefined) $('accountmsg').textContent = T(msg, ...args);
}
async function client() {
  if (sb) return sb;
  await new Promise((ok, fail) => { // chỉ tải thư viện khi cần đăng nhập
    document.head.append(Object.assign(document.createElement('script'), {src: 'vendor/supabase.js', onload: ok, onerror: fail}));
  });
  sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {auth: {storageKey: AUTH_KEY, flowType: 'pkce'}});
  // Tab khác đăng xuất hay đổi người thì tab này ngừng lưu ngay.
  sb.auth.onAuthStateChange((_, session) => { if (user && session?.user.id !== user.id) { user = null; paint('Bạn đã đăng xuất.'); } });
  return sb;
}

// Ván nào đi xa hơn thì giữ, giống cách web HSK giữ điểm cao hơn. Trả về true khi tài khoản đã có ván mới nhất.
const sync = () => syncing ??= doSync().catch(() => { paint('Chưa kết nối được. Ván vẫn lưu trên máy này.'); return false; }).finally(() => { syncing = null; });
async function doSync() {
  if (!user) return false;
  const who = user.id;
  const {data, error} = await sb.from('game_saves').select('save').eq('user_id', who).maybeSingle();
  if (error) throw error;
  if (user?.id !== who) return false;
  let remote = null;
  if (data) {
    try { remote = restore(data.save.s); if (!Number.isFinite(data.save.at)) throw 0; }
    catch { paint('Không đọc được ván trên tài khoản nên game không ghi đè. Hãy tải lại trang.'); return false; }
  }
  const foreign = owner && owner !== who; // ván trên máy là của tài khoản khác: không trộn vào
  if (remote && (foreign || ahead(remote, S))) apply(data.save);
  else if (foreign) { S = newGame(); last = Date.now(); }
  owner = who; save(); render();
  const up = await sb.from('game_saves').upsert({user_id: who, save: saveData()});
  if (up.error) throw up.error;
  if (user?.id === who) paint('Đã lưu lên tài khoản lúc {0}.', new Date().toLocaleTimeString(LANG, {hour: '2-digit', minute: '2-digit'}));
  return true;
}
async function resume() {
  const {data: {session}} = await (await client()).auth.getSession();
  if (!session) return paint();
  user = session.user; paint('Đang lấy ván chơi…');
  await sync();
}
const tryResume = () => resume().catch(() => paint('Chưa kết nối được tài khoản. Ván vẫn lưu trên máy này.'));

// Nút Google chỉ hiện khi dự án Supabase đã bật Google, để không dẫn người chơi vào trang báo lỗi.
async function offerGoogle() {
  if (user || !$('viagoogle').hidden) return;
  const on = await fetch(SUPABASE_URL + '/auth/v1/settings', {headers: {apikey: SUPABASE_KEY}}).then(r => r.json()).then(d => d.external.google === true).catch(() => false);
  $('viagoogle').hidden = !on; $('login').classList.toggle('alt', on);
}
async function loginGoogle() {
  save(); paint('Đang mở trang Google…'); // Google mở ngay trong tab này rồi quay lại; địa chỉ quay về phải có trong Redirect URLs của Supabase
  const {error} = await client().then(c => c.auth.signInWithOAuth({provider: 'google', options: {redirectTo: new URL('.', location.href).href}})).catch(error => ({error}));
  if (error) paint('Không kết nối được máy chủ đăng nhập. Hãy thử lại sau.');
}
async function backFromGoogle() {
  await tryResume();
  history.replaceState(null, '', location.pathname); // bỏ mã đăng nhập hoặc lỗi khỏi thanh địa chỉ
  if (!user) { paint('Chưa đăng nhập được bằng Google. Hãy thử lại.'); offerGoogle(); $('accountbox').showModal(); }
}

async function login(e) {
  e.preventDefault();
  const signup = e.submitter?.id === 'signup', btns = $('loginform').querySelectorAll('button');
  btns.forEach(b => { b.disabled = true; }); paint(signup ? 'Đang tạo tài khoản…' : 'Đang đăng nhập…');
  const {data, error} = await client().then(c => c.auth[signup ? 'signUp' : 'signInWithPassword'](
    {email: $('loginemail').value.trim(), password: $('loginpass').value})).catch(error => ({error}));
  if (error) paint(LOGIN_ERRORS[error.code] ?? (error.status === 429 ? LOGIN_ERRORS.over_request_rate_limit : 'Không kết nối được máy chủ đăng nhập. Hãy thử lại sau.'));
  else if (!data.session) paint(LOGIN_ERRORS.email_not_confirmed); // Supabase còn bật Confirm email
  else { $('loginpass').value = ''; await tryResume(); }
  btns.forEach(b => { b.disabled = false; });
}
async function logout() {
  await syncing;
  // Máy dùng chung: chỉ xóa ván trên máy khi chắc chắn đã lưu lên tài khoản.
  const saved = await sync();
  if (!saved && !await ask(T('Chưa lưu được ván mới nhất lên tài khoản. Vẫn đăng xuất? Ván sẽ được giữ trên máy này.'), T('Đăng xuất'))) return;
  user = null;
  await sb.auth.signOut({scope: 'local'});
  if (saved) { S = newGame(); last = Date.now(); owner = null; save(); render(); }
  paint('Bạn đã đăng xuất.');
}

// Trả về khi đã biết nên chơi ván nào (tối đa 4 giây), để không tính bù giờ vắng trên ván cũ.
function initAccount() {
  $('account').hidden = !SUPABASE_URL || !SUPABASE_KEY;
  if ($('account').hidden) return;
  paint('');
  $('account').onclick = () => { paint(user ? undefined : ''); offerGoogle(); $('accountbox').showModal(); };
  $('loginform').onsubmit = login;
  $('google').onclick = loginGoogle;
  $('logout').onclick = logout;
  const check = () => { if (user) sync(); else if (hasSession()) tryResume(); };
  setInterval(check, 60e3);
  document.addEventListener('visibilitychange', check);
  const back = /[?&](code|error)=/.test(location.search);
  if (back || hasSession()) return Promise.race([back ? backFromGoogle() : tryResume(), new Promise(ok => setTimeout(ok, 4000))]);
}

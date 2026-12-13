export const API = import.meta.env.DEV ? '/api-proxy' : 'https://route-posts.routemisr.com';
export const TOKEN_KEY = 'social-media-react-token';
export const USER_KEY = 'social-media-react-user';

export const PASSWORD_RULE = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[#?!@$%^&*-]).{8,}$/;
export const PASSWORD_HINT = 'كلمة المرور تحتاج 8 خانات على الأقل، وحرف كبير وحرف صغير ورقم ورمز من (#?!@$%^&*-).';

const TIMEOUT_MS = 15000;

const API_MESSAGES = {
  'incorrect email or password': 'البريد أو كلمة المرور غير صحيحة.',
  'invalid email or password': 'البريد أو كلمة المرور غير صحيحة.',
  'user already exists.': 'الاسم أو البريد مستخدم بالفعل، جرّب غيره.',
  'username already exists.': 'اسم المستخدم ده محجوز، جرّب اسم تاني.',
  'email already exists.': 'البريد ده مستخدم بالفعل، جرّب بريد تاني.',
  'post not found': 'المنشور مش موجود.',
  'comment not found': 'التعليق مش موجود.',
  'user not found': 'الحساب مش موجود.',
  'invalid token .. login again': 'انتهت الجلسة، سجّل دخولك تاني.',
  'jwt malformed': 'انتهت الجلسة، سجّل دخولك تاني.',
  'jwt expired': 'انتهت الجلسة، سجّل دخولك تاني.',
};

export const readUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
};

export const idOf = (value) => {
  if (typeof value === 'string') return value;
  return String(value?._id ?? value?.id ?? value?.userId ?? '');
};

export const getData = (result) => result?.data ?? result ?? {};
export const getItems = (result, key) => getData(result)?.[key] ?? [];
export const initials = (user) => String(user?.name || user?.username || user?.email || 'ل').slice(0, 1).toUpperCase();

export const isMine = (post, user) => {
  const me = idOf(user);
  return Boolean(me) && (idOf(post?.user) === me || idOf(post?.userId) === me);
};

export const errorText = (error) => error?.message || 'حصل خطأ غير متوقع. جرّب مرة تانية.';

export const timeAgo = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const delta = Math.max(0, Date.now() - date.getTime());
  if (delta < 60000) return 'دلوقتي';
  if (delta < 3600000) return `من ${Math.floor(delta / 60000)} دقيقة`;
  if (delta < 86400000) return `من ${Math.floor(delta / 3600000)} ساعة`;
  return date.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
};

function messageFor(status, raw) {
  const key = String(raw || '').trim().toLowerCase();
  if (API_MESSAGES[key]) return API_MESSAGES[key];
  if (key.includes('fails to match the required pattern')) return PASSWORD_HINT;
  if (status === 401) return 'انتهت الجلسة، سجّل دخولك تاني.';
  if (status === 403) return 'مش مسموح لك تعمل الإجراء ده.';
  if (status === 409) return 'الاسم أو البريد مستخدم بالفعل، جرّب غيره.';
  if (status === 404) return 'العنصر المطلوب مش موجود.';
  if (status === 429) return 'طلبات كتير في وقت قصير. استنى شوية وجرّب تاني.';
  if (status >= 500) return 'الخدمة مش متاحة دلوقتي، جرّب بعد شوية.';
  return 'الطلب ما نجحش. جرّب تاني.';
}

export async function request(path, { method = 'GET', body, token = localStorage.getItem(TOKEN_KEY) } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const isForm = body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(API + path, {
      method,
      headers,
      body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
      signal: controller.signal,
    });
  } catch (error) {
    const message = error?.name === 'AbortError'
      ? 'السيرفر اتأخر في الرد. جرّب تاني.'
      : 'مش قادر أوصل للسيرفر. اتأكد من الإنترنت وجرّب تاني.';
    throw Object.assign(new Error(message), { status: 0 });
  } finally {
    window.clearTimeout(timer);
  }

  let result = {};
  try {
    result = await response.json();
  } catch {
    result = {};
  }

  if (!response.ok) {
    if (response.status === 401 && token && path !== '/users/change-password') {
      window.dispatchEvent(new Event('social-session-expired'));
    }
    const message = path === '/users/change-password' && response.status === 401
      ? 'كلمة المرور الحالية غير صحيحة.'
      : messageFor(response.status, result.message || result.error);
    throw Object.assign(new Error(message), { status: response.status, details: result.errors });
  }

  return result;
}

export async function likePost(post, user) {
  const me = idOf(user);
  const result = await request(`/posts/${encodeURIComponent(idOf(post))}/like`, { method: 'PUT' });
  const data = getData(result);
  const likes = Array.isArray(post.likes) ? post.likes : [];
  const wasLiked = Boolean(post.likedByMe || post.isLiked || likes.some((item) => idOf(item) === me));
  const liked = typeof data.liked === 'boolean' ? data.liked : !wasLiked;
  const nextLikes = liked
    ? (likes.some((item) => idOf(item) === me) ? likes : [...likes, me])
    : likes.filter((item) => idOf(item) !== me);
  return { ...post, likes: nextLikes, likedByMe: liked, likesCount: data.likesCount ?? nextLikes.length };
}

export async function deletePostRequest(post) {
  await request(`/posts/${encodeURIComponent(idOf(post))}`, { method: 'DELETE' });
}

// GET /posts/:id can fail for a post that is still visible in the feed, so fall back to scanning the feed.
export async function findPostInFeed(id) {
  for (let page = 1; page <= 10; page += 1) {
    const items = getItems(await request(`/posts?page=${page}&limit=50`), 'posts');
    const hit = items.find((item) => idOf(item) === String(id));
    if (hit) return hit;
    if (items.length < 50) break;
  }
  return null;
}

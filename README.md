# Social Media - React

واجهة عربية (RTL) لتطبيق منشورات، مبنية بـ React وVite، وشغالة على [Route Posts API](https://route-posts.routemisr.com).

## اللي بيعمله

- تسجيل حساب جديد وتسجيل دخول (بالبريد أو اسم المستخدم).
- صفحة رئيسية بكل المنشورات، مع فلتر: الكل، اللي بتتابعهم، منشوراتي.
- إنشاء منشور بصورة أو من غيرها، وتعديله وحذفه.
- صفحة تفاصيل المنشور بكل التعليقات، وإضافة تعليق وتعديله وحذفه.
- إعجاب ومشاركة.
- الملف الشخصي مع كل منشورات الحساب.
- تغيير كلمة المرور.

## التشغيل

محتاج Node.js 20 أو أحدث واتصال إنترنت (الخطوط والـAPI).

```bash
npm install
npm run dev
```

وبعدين افتح العنوان اللي Vite بيطبعه. لنسخة إنتاج:

```bash
npm run build
npm run preview
```

## الـAPI

العنوان الأساسي `https://route-posts.routemisr.com`، والطلبات المحمية بترسل `Authorization: Bearer <token>`.

في التطوير الطلبات بتعدي على proxy في Vite (`/api-proxy`) لتفادي CORS أثناء المعاينة، وفي نسخة الإنتاج بتتصل بالـAPI مباشرة.

المسارات المستخدمة:

| الطلبات | المسار |
| --- | --- |
| حساب | `POST /users/signup` · `POST /users/signin` · `GET /users/profile-data` · `PATCH /users/change-password` |
| منشورات | `GET /posts` · `GET /posts/:id` · `POST /posts` · `PUT /posts/:id` · `DELETE /posts/:id` |
| موجز | `GET /posts/feed?only=following` · `GET /posts/feed?only=me` |
| إعجاب ومشاركة | `PUT /posts/:id/like` · `POST /posts/:id/share` |
| تعليقات | `GET /posts/:id/comments` · `POST /posts/:id/comments` · `PUT /posts/:id/comments/:commentId` · `DELETE /posts/:id/comments/:commentId` |

المنشورات والتعليقات بتتبعت `FormData`: المنشور فيه `body` و`image`، والتعليق فيه `content`. تغيير كلمة المرور بياخد `password` و`newPassword` وبيرجع توكن جديد، والتطبيق بيستبدل بيه التوكن القديم.

## الملفات

```
src/
  api.js                 الاتصال بالـAPI والأدوات المشتركة
  App.jsx                المسارات
  context/AuthContext.jsx حالة الدخول والإشعارات
  pages/                 Auth · Home · PostDetails · Profile · NotFound
  components/            Layout · PostCard · PostList · Comment · المودالز
  styles.css
```

## النشر

أي استضافة بتقدم SPA لازم تعيد توجيه المسارات لـ `index.html`. الملفين `vercel.json` و`public/_redirects` جاهزين لـ Vercel وNetlify.

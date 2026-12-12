import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { PASSWORD_HINT, PASSWORD_RULE, errorText, getData, request } from '../api.js';

const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RULE = /^[a-z0-9_]{3,20}$/i;
const today = () => new Date().toISOString().slice(0, 10);

export default function Auth({ mode }) {
  const signup = mode === 'signup';
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (token) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setError('');
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());

    if (signup) {
      if ((values.name || '').trim().length < 2) return setError('اكتب اسمك، حرفين على الأقل.');
      if (!USERNAME_RULE.test((values.username || '').trim())) return setError('اسم المستخدم من 3 إلى 20 حرفًا أو رقمًا أو underscore.');
      if (!EMAIL_RULE.test((values.email || '').trim())) return setError('اكتب بريدًا إلكترونيًا صحيحًا.');
      if (!values.dateOfBirth || new Date(values.dateOfBirth) >= new Date()) return setError('اختار تاريخ ميلاد صحيح قبل النهارده.');
      if (!PASSWORD_RULE.test(values.password || '')) return setError(PASSWORD_HINT);
      if (values.password !== values.rePassword) return setError('كلمتا المرور مش متطابقتين.');
    }

    setBusy(true);
    try {
      const payload = signup
        ? {
          name: values.name.trim(),
          username: values.username.trim().toLowerCase(),
          email: values.email.trim().toLowerCase(),
          dateOfBirth: values.dateOfBirth,
          gender: values.gender,
          password: values.password,
          rePassword: values.rePassword,
        }
        : { login: (values.login || '').trim(), password: values.password };

      const result = await request(signup ? '/users/signup' : '/users/signin', { method: 'POST', body: payload, token: '' });
      const data = getData(result);
      let newToken = data.token || data.accessToken || data.access_token;
      let user = data.user || null;

      if (!newToken && signup) {
        const signed = getData(await request('/users/signin', { method: 'POST', body: { login: payload.username, password: values.password }, token: '' }));
        newToken = signed.token;
        user = signed.user || null;
      }
      if (!newToken) throw new Error('الـAPI لم يرجع رمز تسجيل الدخول.');

      if (!user) {
        try {
          user = getData(await request('/users/profile-data', { token: newToken })).user;
        } catch {
          user = null;
        }
      }

      login(newToken, user);
      navigate('/', { replace: true });
    } catch (error_) {
      setError(errorText(error_));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-screen">
      <section className="auth-art">
        <div className="art-circle"><div className="art-spark">✳</div></div>
        <div className="art-copy">
          <div className="eyebrow">Social Media · React</div>
          <h2>كل حكاية حلوة<br />تبدأ بـ «أهلًا»</h2>
          <p>شارك لحظاتك، واسمع حكايات غيرك. مكانك وسط ناس شبهك.</p>
        </div>
      </section>
      <section className="auth-wrap">
        <div className="auth-card">
          <Link className="brand" to="/login"><span className="brand-mark">ل</span> lamma<span>.</span></Link>
          <h1>{signup ? 'ابدأ حكايتك معانا' : 'أهلًا بيك من جديد'}</h1>
          <p className="auth-sub">{signup ? 'أنشئ حسابك وانضم لمجتمع لَمّة.' : 'سجّل دخولك وارجع لصحابك.'}</p>
          <div className="auth-tabs">
            <button type="button" className={`auth-tab ${!signup ? 'active' : ''}`} onClick={() => navigate('/login')}>تسجيل الدخول</button>
            <button type="button" className={`auth-tab ${signup ? 'active' : ''}`} onClick={() => navigate('/signup')}>حساب جديد</button>
          </div>
          <form onSubmit={submit} style={{ marginTop: 19 }}>
            {signup && (
              <>
                <label className="field"><span>الاسم</span><input name="name" autoComplete="name" required /></label>
                <label className="field"><span>اسم المستخدم</span><input name="username" dir="ltr" autoComplete="username" required /></label>
                <label className="field"><span>البريد الإلكتروني</span><input name="email" type="email" dir="ltr" autoComplete="email" required /></label>
                <label className="field"><span>تاريخ الميلاد</span><input name="dateOfBirth" type="date" max={today()} autoComplete="bday" required /></label>
                <fieldset className="field gender">
                  <legend>النوع</legend>
                  <label><input type="radio" name="gender" value="female" defaultChecked /> أنثى</label>
                  <label><input type="radio" name="gender" value="male" /> ذكر</label>
                </fieldset>
              </>
            )}
            {!signup && <label className="field"><span>البريد الإلكتروني أو اسم المستخدم</span><input name="login" autoComplete="username" required /></label>}
            <label className="field">
              <span>كلمة المرور</span>
              <input name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} required />
            </label>
            {signup && <label className="field"><span>تأكيد كلمة المرور</span><input name="rePassword" type="password" autoComplete="new-password" required /></label>}
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="primary full" disabled={busy}>{busy ? 'لحظة من فضلك…' : signup ? 'إنشاء الحساب ←' : 'دخول للحساب ←'}</button>
          </form>
          <div className="auth-foot">Social Media - React · لَمّة، مساحة تجمعنا.</div>
        </div>
      </section>
    </main>
  );
}

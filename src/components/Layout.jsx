import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';
import PasswordModal from './PasswordModal.jsx';

const TITLES = {
  home: ['مساحة تجمعنا ✳', 'إيه الحكاية النهارده؟', 'شارك لحظتك وخليك قريب من مجتمعك.'],
  profile: ['مساحتك الشخصية', 'ملفي الشخصي', 'كل لحظة شاركتها هنا.'],
  details: ['تفاصيل الحكاية', 'حكاية من المجتمع', 'كل التعليقات في مكان واحد.'],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const screen = pathname === '/' ? 'home' : pathname === '/profile' ? 'profile' : pathname.startsWith('/posts/') ? 'details' : 'other';
  const title = TITLES[screen];
  const refresh = () => setRefreshKey((key) => key + 1);
  const openPassword = () => setPasswordOpen(true);
  const signOut = () => logout('تم تسجيل الخروج.');
  const stat = (value) => (typeof value === 'number' ? value : 0);

  return (
    <div className="shell">
      <header className="topbar">
        <Link className="brand" to="/"><span className="brand-mark">ل</span> lamma<span>.</span></Link>
        <span className="project-title">Social Media - React</span>
        <div className="top-actions">
          <button type="button" className="icon-btn" title="تحديث" onClick={refresh}>↻</button>
          <button type="button" className="icon-btn" title="تغيير كلمة المرور" onClick={openPassword}>♧</button>
          <button type="button" className="user-chip" onClick={() => navigate('/profile')}>
            <Avatar user={user} />
            <span>{user?.name || 'حسابي'}</span>
          </button>
        </div>
      </header>

      <div className="layout">
        <aside className="side">
          <div className="nav-title">مساحتك</div>
          <button type="button" className={`nav-item ${screen === 'home' ? 'active' : ''}`} onClick={() => navigate('/')}><span className="nav-icon">⌂</span> الرئيسية</button>
          <button type="button" className={`nav-item ${screen === 'profile' ? 'active' : ''}`} onClick={() => navigate('/profile')}><span className="nav-icon">◎</span> ملفي الشخصي</button>
          <button type="button" className="nav-item" onClick={openPassword}><span className="nav-icon">♧</span> تغيير كلمة المرور</button>
          <button type="button" className="nav-item" onClick={signOut}><span className="nav-icon">↪</span> تسجيل الخروج</button>
          <div className="side-note">مساحة آمنة للكلام الحلو، الأفكار الجديدة، والناس القريبة من قلبك.</div>
        </aside>

        <main className="feed">
          {title && (
            <div className="welcome">
              <div>
                <div className="eyebrow">{title[0]}</div>
                <h1>{title[1]}</h1>
                <p>{title[2]}</p>
              </div>
              <span className="date">YOUR COMMUNITY, YOUR SPACE</span>
            </div>
          )}
          <Outlet context={{ refreshKey, openPassword }} />
        </main>

        <aside className="rightcol">
          <section className="panel">
            <h3 className="panel-title">ملفك في لمحة</h3>
            <div className="profile-cover"></div>
            <div className="profile-summary">
              <strong>{user?.name || 'عضو لَمّة'}</strong>
              <small>@{user?.username || user?.email || 'lamma-member'}</small>
            </div>
            <div className="stats">
              <div><b>{stat(user?.postsCount)}</b><span>منشوراتي</span></div>
              <div><b>{stat(user?.followersCount)}</b><span>متابعين</span></div>
              <div><b>{stat(user?.followingCount)}</b><span>أتابع</span></div>
            </div>
          </section>
          <section className="panel">
            <h3 className="panel-title">أحاديث المجتمع</h3>
            <div className="trend"><small>١ · أفكار اليوم</small><b>#حكاية_الصبح</b></div>
            <div className="trend"><small>٢ · مساحة إبداع</small><b>#حاجة_بتحبها</b></div>
            <div className="trend"><small>٣ · يوميات</small><b>#لحظتي_النهارده</b></div>
          </section>
          <section className="panel smallprint">Social Media - React · لَمّة © 2026</section>
        </aside>
      </div>

      <nav className="mobile-nav">
        <button type="button" className={screen === 'home' ? 'active' : ''} onClick={() => navigate('/')}>⌂</button>
        <button type="button" onClick={refresh}>↻</button>
        <button type="button" className={screen === 'profile' ? 'active' : ''} onClick={() => navigate('/profile')}>◎</button>
        <button type="button" onClick={openPassword}>♧</button>
        <button type="button" onClick={signOut}>↪</button>
      </nav>

      {passwordOpen && <PasswordModal onClose={() => setPasswordOpen(false)} />}
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { idOf, isMine, getData, getItems, request, errorText, likePost, deletePostRequest } from '../api.js';
import Avatar from '../components/Avatar.jsx';
import PostList from '../components/PostList.jsx';
import EditPostModal from '../components/EditPostModal.jsx';

const PAGE_SIZE = 50;
const MAX_PAGES = 40;

async function loadAllPages(path, extra = '') {
  const seen = new Map();
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const result = await request(`${path}?page=${page}&limit=${PAGE_SIZE}${extra}`);
    const chunk = getItems(result, 'posts');
    chunk.forEach((post) => seen.set(idOf(post), post));
    const pages = result?.meta?.pagination?.numberOfPages;
    if (chunk.length < PAGE_SIZE || (pages && page >= pages)) break;
  }
  return [...seen.values()];
}

// The feed endpoint returns the signed-in user's own posts; the other two paths are fallbacks.
async function loadMyPosts(current) {
  const attempts = [
    () => loadAllPages('/posts/feed', '&only=me'),
    () => loadAllPages(`/users/${encodeURIComponent(idOf(current))}/posts`),
    async () => (await loadAllPages('/posts')).filter((post) => isMine(post, current)),
  ];
  let failure;
  for (const attempt of attempts) {
    try {
      return await attempt();
    } catch (error) {
      if (error.status === 401) throw error;
      failure = error;
    }
  }
  throw failure;
}

export default function Profile() {
  const { user, saveUser, notify } = useAuth();
  const { refreshKey, openPassword } = useOutletContext();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingPost, setEditingPost] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const current = getData(await request('/users/profile-data')).user;
      setProfile(current);
      saveUser(current);
      setPosts(await loadMyPosts(current));
    } catch (error_) {
      setError(errorText(error_));
    } finally {
      setLoading(false);
    }
  }, [saveUser]);

  useEffect(() => { load(); }, [load, refreshKey]);

  async function onLike(post) {
    try {
      const updated = await likePost(post, profile || user);
      setPosts((old) => old.map((item) => (idOf(item) === idOf(post) ? updated : item)));
    } catch (error_) {
      notify(errorText(error_));
    }
  }

  async function onDelete(post) {
    if (!window.confirm('متأكد إنك عايز تحذف المنشور؟')) return;
    try {
      await deletePostRequest(post);
      setPosts((old) => old.filter((item) => idOf(item) !== idOf(post)));
      notify('اتحذف المنشور.');
    } catch (error_) {
      notify(errorText(error_));
    }
  }

  if (error) {
    return (
      <div className="empty">
        <strong>تعذر إكمال الطلب</strong>
        <p>{error}</p>
        <button className="primary" onClick={load}>حاول تاني</button>
      </div>
    );
  }

  const me = profile || user;

  return (
    <>
      <section className="panel profile-page">
        <div className="profile-cover"></div>
        <div className="profile-head">
          <Avatar user={me} large />
          <div>
            <strong>{me?.name}</strong>
            <small>@{me?.username}</small>
          </div>
          <button className="ghost" onClick={openPassword}>تغيير كلمة المرور</button>
        </div>
        <div className="stats">
          <div><b>{posts.length}</b><span>منشوراتي</span></div>
          <div><b>{profile?.followersCount ?? 0}</b><span>متابعين</span></div>
          <div><b>{profile?.followingCount ?? 0}</b><span>أتابع</span></div>
        </div>
      </section>

      <PostList posts={posts} loading={loading} onLike={onLike} onDelete={onDelete} onEdit={setEditingPost} />

      {editingPost && (
        <EditPostModal
          post={editingPost}
          onClose={() => setEditingPost(null)}
          onSaved={(updated) => setPosts((old) => old.map((item) => (idOf(item) === idOf(editingPost) ? updated : item)))}
        />
      )}
    </>
  );
}

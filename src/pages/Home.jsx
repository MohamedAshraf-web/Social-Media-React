import { useCallback, useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { idOf, isMine, getItems, request, errorText, likePost, deletePostRequest } from '../api.js';
import Avatar from '../components/Avatar.jsx';
import PostList from '../components/PostList.jsx';
import EditPostModal from '../components/EditPostModal.jsx';

const PAGE_SIZE = 10;
const FILTERS = [['all', 'الكل'], ['following', 'أتابعهم'], ['me', 'منشوراتي']];

async function fetchFeed(filter, page, user) {
  if (filter === 'all') {
    const items = getItems(await request(`/posts?page=${page}&limit=${PAGE_SIZE}`), 'posts');
    return { items, hasMore: items.length >= PAGE_SIZE };
  }

  try {
    const only = filter === 'me' ? 'me' : 'following';
    const items = getItems(await request(`/posts/feed?only=${only}&page=${page}&limit=${PAGE_SIZE}`), 'posts');
    return { items, hasMore: items.length >= PAGE_SIZE };
  } catch (error) {
    if (filter !== 'me' || error.status === 401) throw error;
    const all = getItems(await request(`/posts?page=${page}&limit=50`), 'posts');
    return { items: all.filter((post) => isMine(post, user)), hasMore: all.length >= 50 };
  }
}

export default function Home() {
  const { user, notify } = useAuth();
  const { refreshKey } = useOutletContext();
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [pageError, setPageError] = useState('');
  const [postText, setPostText] = useState('');
  const [postFile, setPostFile] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const requestSeq = useRef(0);
  const meId = idOf(user);

  const loadPosts = useCallback(async (nextPage = 1, append = false) => {
    const current = ++requestSeq.current;
    setLoading(true);
    setPageError('');
    try {
      const { items, hasMore: more } = await fetchFeed(filter, nextPage, { _id: meId });
      if (current !== requestSeq.current) return;
      setPosts((old) => (append ? [...old, ...items] : items));
      setPage(nextPage);
      setHasMore(more);
    } catch (error) {
      if (current === requestSeq.current) setPageError(errorText(error));
    } finally {
      if (current === requestSeq.current) setLoading(false);
    }
  }, [filter, meId]);

  useEffect(() => { loadPosts(1, false); }, [loadPosts, refreshKey]);

  async function createPost(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const body = postText.trim();
    if (!body && !postFile) return notify('اكتب حاجة أو أضف صورة.');

    const form = new FormData();
    form.set('body', body || ' ');
    if (postFile) form.set('image', postFile);

    try {
      await request('/posts', { method: 'POST', body: form });
      setPostText('');
      setPostFile(null);
      formElement.reset();
      notify('اتنشرت لحظتك.');
      await loadPosts(1, false);
    } catch (error) {
      notify(errorText(error));
    }
  }

  async function onLike(post) {
    try {
      const updated = await likePost(post, user);
      setPosts((old) => old.map((item) => (idOf(item) === idOf(post) ? updated : item)));
    } catch (error) {
      notify(errorText(error));
    }
  }

  async function onDelete(post) {
    if (!window.confirm('متأكد إنك عايز تحذف المنشور؟')) return;
    try {
      await deletePostRequest(post);
      setPosts((old) => old.filter((item) => idOf(item) !== idOf(post)));
      notify('اتحذف المنشور.');
    } catch (error) {
      notify(errorText(error));
    }
  }

  return (
    <>
      <form className="composer" onSubmit={createPost}>
        <div className="compose-top">
          <Avatar user={user} />
          <textarea value={postText} maxLength={500} onChange={(event) => setPostText(event.target.value)} placeholder="اكتب حاجة حلوة... إيه اللي في بالك؟" />
          <label className="tool upload-label">
            ▧ صورة
            <input hidden type="file" name="image" accept="image/png,image/jpeg,image/webp" onChange={(event) => setPostFile(event.target.files?.[0] || null)} />
          </label>
        </div>
        {postFile && (
          <div className="file-note">
            {postFile.name}
            <button type="button" className="text-button" onClick={() => setPostFile(null)}>إزالة</button>
          </div>
        )}
        <div className="compose-tools">
          <span className="muted">{postText.length}/500</span>
          <button className="primary">انشر لحظتك ↑</button>
        </div>
      </form>

      <div className="filter-row">
        {FILTERS.map(([key, label]) => (
          <button type="button" key={key} className={`filter ${filter === key ? 'active' : ''}`} onClick={() => setFilter(key)}>{label}</button>
        ))}
      </div>

      {pageError ? (
        <div className="empty">
          <strong>تعذر إكمال الطلب</strong>
          <p>{pageError}</p>
          <button className="primary" onClick={() => loadPosts(1, false)}>حاول تاني</button>
        </div>
      ) : (
        <>
          <PostList posts={posts} loading={loading} onLike={onLike} onDelete={onDelete} onEdit={setEditingPost} />
          <button className={`load-more ${!hasMore || loading ? 'hidden' : ''}`} onClick={() => loadPosts(page + 1, true)}>عرض منشورات أقدم</button>
        </>
      )}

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

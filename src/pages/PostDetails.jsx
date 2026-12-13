import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { idOf, getData, getItems, request, errorText, likePost, deletePostRequest, findPostInFeed } from '../api.js';
import PostCard from '../components/PostCard.jsx';
import Comment from '../components/Comment.jsx';
import Modal from '../components/Modal.jsx';
import EditPostModal from '../components/EditPostModal.jsx';

const COMMENTS_PER_PAGE = 50;
const MAX_COMMENT_PAGES = 20;

export default function PostDetails() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user, notify } = useAuth();
  const { refreshKey } = useOutletContext();
  const passedPost = useRef(state?.post);
  const [post, setPost] = useState(state?.post || null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState('');
  const [editingComment, setEditingComment] = useState(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [editingPost, setEditingPost] = useState(false);
  const base = `/posts/${encodeURIComponent(id)}`;

  const loadComments = useCallback(async () => {
    const collected = [];
    for (let page = 1; page <= MAX_COMMENT_PAGES; page += 1) {
      const result = await request(`${base}/comments?page=${page}&limit=${COMMENTS_PER_PAGE}`);
      const chunk = getItems(result, 'comments');
      collected.push(...chunk);
      const pages = result?.meta?.pagination?.numberOfPages;
      if (chunk.length < COMMENTS_PER_PAGE || (pages && page >= pages)) break;
    }
    setComments(collected);
    setPost((current) => (current ? { ...current, commentsCount: collected.length } : current));
    return collected;
  }, [base]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const [one, list] = await Promise.allSettled([request(base), loadComments()]);
    if (list.status === 'rejected') {
      setError(errorText(list.reason));
      setLoading(false);
      return;
    }
    let found = one.status === 'fulfilled' ? getData(one.value).post : null;
    if (!found) found = passedPost.current || await findPostInFeed(id).catch(() => null);
    if (found) setPost((current) => ({ ...found, commentsCount: current?.commentsCount ?? found.commentsCount }));
    else setError('المنشور ده مش موجود أو اتحذف.');
    setLoading(false);
  }, [base, id, loadComments]);

  useEffect(() => { load(); }, [load, refreshKey]);

  async function onLike() {
    try {
      setPost(await likePost(post, user));
    } catch (error_) {
      notify(errorText(error_));
    }
  }

  async function onDelete() {
    if (!window.confirm('متأكد إنك عايز تحذف المنشور؟')) return;
    try {
      await deletePostRequest(post);
      notify('اتحذف المنشور.');
      navigate('/', { replace: true });
    } catch (error_) {
      notify(errorText(error_));
    }
  }

  async function createComment(event) {
    event.preventDefault();
    const content = draft.trim();
    if (!content) return;
    const form = new FormData();
    form.set('content', content);
    try {
      await request(`${base}/comments`, { method: 'POST', body: form });
      setDraft('');
      await loadComments();
      notify('اتضاف تعليقك.');
    } catch (error_) {
      notify(errorText(error_));
    }
  }

  async function saveCommentEdit(event) {
    event.preventDefault();
    const content = commentDraft.trim();
    if (!content || !editingComment) return;
    const form = new FormData();
    form.set('content', content);
    try {
      await request(`${base}/comments/${encodeURIComponent(idOf(editingComment))}`, { method: 'PUT', body: form });
      await loadComments();
      setEditingComment(null);
      notify('اتعدل التعليق.');
    } catch (error_) {
      notify(errorText(error_));
    }
  }

  async function deleteComment(comment) {
    if (!window.confirm('تحذف التعليق؟')) return;
    try {
      await request(`${base}/comments/${encodeURIComponent(idOf(comment))}`, { method: 'DELETE' });
      await loadComments();
      notify('اتحذف التعليق.');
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
        <button className="ghost back-button" onClick={() => navigate('/')}>→ الرجوع للمنشورات</button>
      </div>
    );
  }

  if (!post) return <div className="loading">جاري تحميل المنشور…</div>;

  return (
    <>
      <PostCard post={post} detailed onLike={onLike} onDelete={onDelete} onEdit={() => setEditingPost(true)} onOpen={() => {}} />
      <section className="panel comments-panel">
        <h3 className="panel-title">التعليقات ({comments.length})</h3>
        {loading
          ? <div className="loading">جاري تحميل التعليقات…</div>
          : comments.map((comment) => (
            <Comment
              key={idOf(comment)}
              comment={comment}
              post={post}
              onEdit={() => { setEditingComment(comment); setCommentDraft(comment.content || comment.body || comment.text || ''); }}
              onDelete={() => deleteComment(comment)}
            />
          ))}
        <form className="comment-form" onSubmit={createComment}>
          <input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={300} required placeholder="اكتب تعليقًا لطيفًا..." />
          <button className="send" aria-label="إرسال التعليق">↑</button>
        </form>
      </section>
      <button className="ghost back-button" onClick={() => navigate('/')}>→ الرجوع للمنشورات</button>
      {editingPost && (
        <EditPostModal
          post={post}
          onClose={() => setEditingPost(false)}
          onSaved={(updated) => setPost((current) => ({ ...updated, commentsCount: current.commentsCount }))}
        />
      )}
      {editingComment && (
        <Modal title="تعديل التعليق" onClose={() => setEditingComment(null)}>
          <form onSubmit={saveCommentEdit}>
            <label className="field"><span>نص التعليق</span><textarea value={commentDraft} onChange={(event) => setCommentDraft(event.target.value)} maxLength={300} required /></label>
            <div className="modal-actions">
              <button type="button" className="ghost" onClick={() => setEditingComment(null)}>إلغاء</button>
              <button className="primary">حفظ التعديل</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

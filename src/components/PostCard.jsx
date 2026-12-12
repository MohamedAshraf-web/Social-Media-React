import { useNavigate } from 'react-router-dom';
import { errorText, idOf, request, timeAgo } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';

function SharedPost({ post }) {
  const navigate = useNavigate();
  const open = () => navigate(`/posts/${encodeURIComponent(idOf(post))}`);
  return (
    <div
      className="shared-post"
      role="link"
      tabIndex={0}
      onClick={open}
      onKeyDown={(event) => { if (event.key === 'Enter') open(); }}
    >
      <div className="shared-head">
        <Avatar user={post.user} />
        <div>
          <strong>{post.user?.name || post.user?.username || 'عضو المجتمع'}</strong>
          <small>@{post.user?.username || 'lamma-member'} · {timeAgo(post.createdAt)}</small>
        </div>
      </div>
      {post.body && <div className="shared-text">{post.body}</div>}
      {post.image && <img className="shared-image" src={post.image} alt="صورة المنشور الأصلي" loading="lazy" />}
    </div>
  );
}

export default function PostCard({ post, onLike, onDelete, onEdit, onOpen, detailed = false }) {
  const { user, notify } = useAuth();
  const navigate = useNavigate();
  const author = typeof post.user === 'object' && post.user
    ? post.user
    : { name: post.name, username: post.username, _id: post.userId };
  const me = idOf(user);
  const own = Boolean(me) && idOf(author) === me;
  const likes = Array.isArray(post.likes) ? post.likes : [];
  const liked = Boolean(post.likedByMe || post.isLiked || likes.some((item) => idOf(item) === me));
  const likeCount = post.likesCount ?? likes.length;
  const topComment = post.topComment;
  const shared = post.sharedPost;

  async function share() {
    try {
      await request(`/posts/${encodeURIComponent(idOf(post))}/share`, { method: 'POST', body: {} });
      notify('تمت مشاركة المنشور.');
    } catch (error) {
      notify(errorText(error));
    }
  }

  return (
    <article className="post">
      <div className="post-head">
        <Avatar user={author} />
        <div className="post-ident">
          <div className="post-name">{author.name || author.username || 'عضو المجتمع'}</div>
          <div className="post-handle">@{author.username || 'lamma-member'}</div>
        </div>
        <span className="post-date">{timeAgo(post.createdAt)}</span>
        {!detailed && <button type="button" className="more" title="تفاصيل المنشور" onClick={onOpen}>•••</button>}
      </div>

      {(post.body || post.content) && <div className="post-text">{post.body || post.content}</div>}
      {post.image && <img className="post-image" src={post.image} alt="صورة المنشور" loading="lazy" />}
      {shared && <SharedPost post={shared} />}
      {!shared && post.isShare && <div className="shared-post shared-missing">المنشور الأصلي مش متاح.</div>}

      {!detailed && topComment && (
        <button type="button" className="comments-preview" onClick={() => navigate(`/posts/${encodeURIComponent(idOf(post))}`)}>
          <strong>{topComment.commentCreator?.name || topComment.commentCreator?.username || 'عضو'}</strong>
          <span>{topComment.content}</span>
        </button>
      )}

      <div className="post-stats">
        <span>♥ {likeCount} إعجاب</span>
        <span>{post.commentsCount || 0} تعليق</span>
      </div>
      <div className="post-actions">
        <button type="button" className={`post-action ${liked ? 'liked' : ''}`} onClick={onLike}>{liked ? '♥ أعجبني' : '♡ إعجاب'}</button>
        <button type="button" className="post-action" onClick={onOpen}>◌ {detailed ? 'التعليقات بالأسفل' : 'التعليقات'}</button>
        <button type="button" className="post-action" onClick={share}>↗ مشاركة</button>
        {own && (
          <>
            <button type="button" className="post-action" onClick={onEdit}>✎ تعديل</button>
            <button type="button" className="post-action danger" onClick={onDelete}>× حذف</button>
          </>
        )}
      </div>
    </article>
  );
}

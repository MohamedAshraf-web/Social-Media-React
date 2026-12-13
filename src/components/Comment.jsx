import { idOf, timeAgo } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';

export default function Comment({ comment, post, onEdit, onDelete }) {
  const { user } = useAuth();
  const author = comment.commentCreator || comment.user || comment.author || { name: comment.username, _id: comment.userId };
  const me = idOf(user);
  const owner = Boolean(me) && idOf(author) === me;
  const postOwner = Boolean(me) && idOf(post.user) === me;

  return (
    <div className="comment">
      <Avatar user={author} />
      <div className="comment-body">
        <div className="comment-meta">
          <strong>{author.name || author.username || 'عضو'}</strong>
          <span>{timeAgo(comment.createdAt)}</span>
        </div>
        <div className="comment-text">{comment.content || comment.body || comment.text}</div>
        {(owner || postOwner) && (
          <div className="comment-controls">
            {owner && <button type="button" className="post-action" onClick={onEdit}>تعديل</button>}
            <button type="button" className="post-action danger" onClick={onDelete}>حذف</button>
          </div>
        )}
      </div>
    </div>
  );
}

import { useNavigate } from 'react-router-dom';
import { idOf } from '../api.js';
import PostCard from './PostCard.jsx';

export default function PostList({ posts, loading, onLike, onDelete, onEdit }) {
  const navigate = useNavigate();

  if (loading && !posts.length) return <div className="loading">بنجهّز مساحتك...</div>;
  if (!posts.length) {
    return (
      <div className="empty">
        <div className="empty-icon">✳</div>
        <strong>لسه مفيش حكايات هنا</strong>
        <p>ابدأها بمنشور منك، أو جرّب فلتر تاني.</p>
      </div>
    );
  }

  return posts.map((post) => (
    <PostCard
      key={idOf(post)}
      post={post}
      onLike={() => onLike(post)}
      onDelete={() => onDelete(post)}
      onEdit={() => onEdit(post)}
      onOpen={() => navigate(`/posts/${encodeURIComponent(idOf(post))}`, { state: { post } })}
    />
  ));
}

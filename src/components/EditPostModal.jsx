import { idOf, getData, request, errorText } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Modal from './Modal.jsx';

export default function EditPostModal({ post, onClose, onSaved }) {
  const { user, notify } = useAuth();

  async function save(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const body = (fields.get('body') || '').trim();
    const file = fields.get('image');
    const removeImage = fields.get('removeImage') === 'on';

    const form = new FormData();
    form.set('body', body || ' ');
    if (file?.size) form.set('image', file);
    if (removeImage) form.set('removeImage', 'true');

    try {
      const result = await request(`/posts/${encodeURIComponent(idOf(post))}`, { method: 'PUT', body: form });
      const returned = getData(result).post;
      const updated = returned
        ? {
          ...post,
          ...returned,
          user: returned.user && typeof returned.user === 'object' ? returned.user : post.user || user,
          userId: returned.userId || post.userId,
        }
        : {
          ...post,
          body,
          image: removeImage ? undefined : file?.size ? URL.createObjectURL(file) : post.image,
        };
      onSaved(updated);
      onClose();
      notify('اتعدل المنشور.');
    } catch (error) {
      notify(errorText(error));
    }
  }

  return (
    <Modal title="تعديل المنشور" onClose={onClose}>
      <form onSubmit={save}>
        <label className="field"><span>نص المنشور</span><textarea name="body" defaultValue={post.body || ''} maxLength={500} /></label>
        <label className="field"><span>تغيير الصورة</span><input name="image" type="file" accept="image/png,image/jpeg,image/webp" /></label>
        {post.image && <label className="check-field"><input type="checkbox" name="removeImage" /> حذف الصورة الحالية</label>}
        <div className="modal-actions">
          <button type="button" className="ghost" onClick={onClose}>إلغاء</button>
          <button className="primary">حفظ التعديل</button>
        </div>
      </form>
    </Modal>
  );
}

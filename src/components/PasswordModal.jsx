import { useState } from 'react';
import { PASSWORD_HINT, PASSWORD_RULE, errorText, getData, request } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Modal from './Modal.jsx';

export default function PasswordModal({ onClose }) {
  const { notify, updateToken } = useAuth();
  const [fields, setFields] = useState({ password: '', newPassword: '', rePassword: '' });
  const set = (key) => (event) => setFields((current) => ({ ...current, [key]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    if (fields.newPassword !== fields.rePassword) return notify('كلمتا المرور الجديدتان مش متطابقتين.');
    if (!PASSWORD_RULE.test(fields.newPassword)) return notify(PASSWORD_HINT);
    if (fields.password === fields.newPassword) return notify('كلمة المرور الجديدة لازم تختلف عن الحالية.');
    try {
      const result = await request('/users/change-password', {
        method: 'PATCH',
        body: { password: fields.password, newPassword: fields.newPassword },
      });
      const newToken = getData(result).token;
      if (newToken) updateToken(newToken);
      onClose();
      notify('اتغيرت كلمة المرور.');
    } catch (error) {
      notify(errorText(error));
    }
  }

  return (
    <Modal title="تغيير كلمة المرور" onClose={onClose}>
      <form onSubmit={submit}>
        <label className="field">
          <span>كلمة المرور الحالية</span>
          <input type="password" value={fields.password} onChange={set('password')} autoComplete="current-password" required />
        </label>
        <label className="field">
          <span>كلمة المرور الجديدة</span>
          <input type="password" value={fields.newPassword} onChange={set('newPassword')} autoComplete="new-password" minLength={8} required />
        </label>
        <label className="field">
          <span>تأكيد كلمة المرور الجديدة</span>
          <input type="password" value={fields.rePassword} onChange={set('rePassword')} autoComplete="new-password" required />
        </label>
        <div className="modal-actions">
          <button type="button" className="ghost" onClick={onClose}>إلغاء</button>
          <button className="primary">تحديث كلمة المرور</button>
        </div>
      </form>
    </Modal>
  );
}

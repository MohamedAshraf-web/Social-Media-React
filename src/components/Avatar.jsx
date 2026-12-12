import { initials } from '../api.js';

export default function Avatar({ user, large = false }) {
  const photo = user?.photo || user?.photoUrl || user?.image || user?.avatar || user?.profileImage;
  const cls = `avatar ${large ? 'large' : ''}`;
  return photo
    ? <img className={cls} src={photo} alt="" onError={(e) => { e.currentTarget.hidden = true; }} />
    : <span className={cls}>{initials(user)}</span>;
}

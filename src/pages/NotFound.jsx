import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="empty">
      <div className="empty-icon">✳</div>
      <strong>404 · الصفحة مش موجودة</strong>
      <p>اللينك ده غلط أو الصفحة اتنقلت.</p>
      <Link className="primary" to="/">الرجوع للرئيسية</Link>
    </div>
  );
}

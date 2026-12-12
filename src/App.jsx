import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Auth from './pages/Auth.jsx';
import Home from './pages/Home.jsx';
import PostDetails from './pages/PostDetails.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';

function Protected() {
  const { token } = useAuth();
  return token ? <Layout /> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Auth key="signin" mode="signin" />} />
      <Route path="/signup" element={<Auth key="signup" mode="signup" />} />
      <Route element={<Protected />}>
        <Route index element={<Home />} />
        <Route path="posts/:id" element={<PostDetails />} />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

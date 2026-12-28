import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';
import { FaBars, FaTimes, FaHome, FaFolderOpen, FaClock, FaPlus, FaUserCircle, FaSignOutAlt, FaTrashAlt, FaMoon, FaSun } from 'react-icons/fa';

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem('cloudvault-theme') !== 'light');

  useEffect(() => {
    document.documentElement.classList.toggle('light-theme', !dark);
    localStorage.setItem('cloudvault-theme', dark ? 'dark' : 'light');
  }, [dark]);

  const logout = async () => { await signOut(auth); setIsOpen(false); navigate('/', { replace: true }); };
  const links = [
    ['/dashboard', 'Dashboard', FaHome], ['/files', 'My Files', FaFolderOpen],
    ['/recent', 'Recent', FaClock], ['/trash', 'Trash', FaTrashAlt],
  ];
  return <>
    <header className="cv-mobile-header lg:hidden"><button onClick={() => setIsOpen(true)}><FaBars /></button><b>CloudVault</b><span /> </header>
    {isOpen && <div onClick={() => setIsOpen(false)} className="fixed inset-0 bg-black/50 z-40 lg:hidden" />}
    <aside className={`cv-sidebar ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
      <div className="lg:hidden flex justify-end p-4"><button onClick={() => setIsOpen(false)}><FaTimes /></button></div>
      <div className="px-5 pt-5 text-xl font-bold text-blue-500">CloudVault</div>
      <div className="px-4 mt-6"><Link to="/upload" onClick={() => setIsOpen(false)} className="cv-new"><FaPlus /> New Upload</Link></div>
      <nav className="mt-6 px-2 space-y-1">{links.map(([path, label, Icon]) => <Link key={path} to={path} onClick={() => setIsOpen(false)} className={`cv-nav-link ${location.pathname === path ? 'active' : ''}`}><Icon />{label}</Link>)}</nav>
      <div className="mt-auto border-t border-gray-700 p-4">
        <button onClick={() => setDark((v) => !v)} className="cv-nav-link w-full mb-3">{dark ? <FaSun /> : <FaMoon />}{dark ? 'Light mode' : 'Dark mode'}</button>
        <Link to="/profile" onClick={() => setIsOpen(false)} className="cv-nav-link"><FaUserCircle /> My Profile</Link>
        <button onClick={logout} className="cv-nav-link w-full mt-2 text-red-400"><FaSignOutAlt /> Logout</button>
      </div>
    </aside><div className="hidden lg:block w-60 sm:w-64 shrink-0" />
  </>;
}

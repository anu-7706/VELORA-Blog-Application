import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { PenLine, Search, Bookmark, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { clearSession, getUser } from '../lib/api';

export default function Header() {
  const user = getUser();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const logout = () => {
    clearSession();
    navigate('/');
    window.location.reload();
  };

  const topicsActive =
    location.pathname === '/' && location.hash === '#topics';

  return (
    <header className="topbar">
      <div className="nav-wrap">

        <Link to="/" className="brand">
          VELORA<span>®</span>
          <small>THE EDITORIAL JOURNAL</small>
        </Link>

        <nav className={open ? 'nav-links show' : 'nav-links'}>

         <Link
  to="/"
  className={
    location.pathname === '/' && location.hash !== '#topics'
      ? 'active'
      : ''
  }
  onClick={() => {
    setOpen(false);
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }}
>
  Discover
</Link>

          <Link
            to="/#topics"
            className={topicsActive ? 'active' : ''}
            onClick={() => setOpen(false)}
          >
            Topics
          </Link>

          {user && (
            <NavLink
              to="/saved"
              onClick={() => setOpen(false)}
            >
              Saved
            </NavLink>
          )}

        </nav>

        <div className="nav-actions">

          <Link
            className="icon-link"
            to="/?focus=search"
            aria-label="Search"
          >
            <Search size={18}/>
          </Link>

          {user ? (
            <>
              <Link to="/write" className="write-btn">
                <PenLine size={15}/> Write a story
              </Link>

              <button
                className="avatar"
                title={user.name}
                onClick={() => navigate('/dashboard')}
              >
                {user.name?.[0]?.toUpperCase()}
              </button>

              <button
                className="plain-icon logout"
                onClick={logout}
                title="Log out"
              >
                <LogOut size={17}/>
              </button>
            </>
          ) : (
            <>
              <Link className="signin" to="/login">
                Sign in
              </Link>

              <Link className="join-btn" to="/register">
                Join VELORA <span>↗</span>
              </Link>
            </>
          )}

          <button
            className="mobile-menu"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X/> : <Menu/>}
          </button>

        </div>
      </div>
    </header>
  );
}
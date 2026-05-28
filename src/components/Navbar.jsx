import React from 'react';
import './Navbar.css';

export default function Navbar({ isLoggedIn, onProfile, onLoginClick, onSignupClick, onLogout }) {
  return (
    <header className="navbar">
      <div className="navbar-inner page-layout">
        <a href="/" className="navbar-logo">CarreFlow</a>
        <nav className="navbar-right">
          {isLoggedIn ? (
            <>
              <a href="#" className="navbar-link" onClick={(e) => { e.preventDefault(); onProfile?.(); }}>
                사용자 정보
              </a>
              <button className="btn btn-outline" onClick={onLogout}>로그아웃</button>
            </>
          ) : (
            <>
              <button className="btn btn-outline" onClick={onLoginClick}>로그인</button>
              <button className="btn btn-dark" onClick={onSignupClick}>회원가입</button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
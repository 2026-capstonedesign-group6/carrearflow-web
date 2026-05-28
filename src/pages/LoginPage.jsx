import React, { useState } from 'react';
import { login, redirectToKakaoLogin } from '../api/auth';
import './LoginPage.css';

export default function LoginPage({ onLogin, onGoSignup, oauthError, onClearOauthError }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(email, password);
      onLogin(data.accessToken);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">로그인</h1>

        {oauthError && (
          <p className="error-box" onClick={onClearOauthError} style={{ cursor: 'pointer' }}>
            {oauthError}
          </p>
        )}
        {error && <p className="error-box">{error}</p>}

        <form onSubmit={handleSubmit} className="auth-form">
          <label className="auth-label">
            이메일
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com"
              required
            />
          </label>

          <label className="auth-label">
            비밀번호
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="비밀번호를 입력하세요"
              required
            />
          </label>

          <button type="submit" className="btn btn-dark auth-submit" disabled={loading}>
            {loading ? '로그인 중...' : '로그인'}
          </button>
        </form>

        <div className="auth-divider">
          <span>또는</span>
        </div>

        <button
          type="button"
          className="btn-kakao"
          onClick={redirectToKakaoLogin}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path fillRule="evenodd" clipRule="evenodd" d="M9 1.5C4.858 1.5 1.5 4.134 1.5 7.38c0 2.07 1.372 3.888 3.444 4.938l-.876 3.27a.188.188 0 0 0 .288.204l3.822-2.532A8.57 8.57 0 0 0 9 13.26c4.142 0 7.5-2.634 7.5-5.88S13.142 1.5 9 1.5z" fill="#3C1E1E"/>
          </svg>
          카카오로 로그인
        </button>

        <p className="auth-footer">
          계정이 없으신가요?{' '}
          <button type="button" className="auth-link" onClick={onGoSignup}>
            회원가입
          </button>
        </p>
      </div>
    </div>
  );
}

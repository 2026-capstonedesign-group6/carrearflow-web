import React, { useState } from 'react';
import { signup, verifyEmail } from '../api/auth';
import './LoginPage.css';

const STEP = { FORM: 'form', VERIFY: 'verify', DONE: 'done' };

export default function SignupPage({ onGoLogin }) {
  const [step, setStep] = useState(STEP.FORM);

  // 폼 상태
  const [email, setEmail] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');

  // 인증 코드 상태
  const [code, setCode] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signup(email, nickname, password);
      setStep(STEP.VERIFY);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await verifyEmail(email, code);
      setStep(STEP.DONE);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (step === STEP.DONE) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1 className="auth-title">회원가입 완료</h1>
          <p className="auth-desc">이메일 인증이 완료되었습니다. 로그인 후 이용해주세요.</p>
          <button className="btn btn-dark auth-submit" onClick={onGoLogin}>
            로그인하러 가기
          </button>
        </div>
      </div>
    );
  }

  if (step === STEP.VERIFY) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1 className="auth-title">이메일 인증</h1>
          <p className="auth-desc">{email}으로 인증 코드를 보냈습니다.</p>

          {error && <p className="error-box">{error}</p>}

          <form onSubmit={handleVerify} className="auth-form">
            <label className="auth-label">
              인증 코드 (6자리)
              <input
                type="text"
                className="input"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="123456"
                maxLength={6}
                required
              />
            </label>
            <button type="submit" className="btn btn-dark auth-submit" disabled={loading}>
              {loading ? '확인 중...' : '인증 확인'}
            </button>
          </form>

          <p className="auth-footer">
            <button type="button" className="auth-link" onClick={() => setStep(STEP.FORM)}>
              이전으로
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">회원가입</h1>

        {error && <p className="error-box">{error}</p>}

        <form onSubmit={handleSignup} className="auth-form">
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
            닉네임 (2~20자)
            <input
              type="text"
              className="input"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="홍길동"
              minLength={2}
              maxLength={20}
              required
            />
          </label>

          <label className="auth-label">
            비밀번호 (8자 이상)
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="비밀번호를 입력하세요"
              minLength={8}
              required
            />
          </label>

          <button type="submit" className="btn btn-dark auth-submit" disabled={loading}>
            {loading ? '처리 중...' : '회원가입'}
          </button>
        </form>

        <p className="auth-footer">
          이미 계정이 있으신가요?{' '}
          <button type="button" className="auth-link" onClick={onGoLogin}>
            로그인
          </button>
        </p>
      </div>
    </div>
  );
}

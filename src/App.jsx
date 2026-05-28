import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import StepTabs, { STEPS } from './components/StepTabs';
import MainPage       from './pages/MainPage';
import LoginPage      from './pages/LoginPage';
import SignupPage     from './pages/SignupPage';
import UserProfilePage from './pages/UserProfilePage';
import Step1Input     from './pages/Step1Input';
import Step2Group     from './pages/Step2Group';
import Step3CV        from './pages/Step3CV';
import Step4Question  from './pages/Step4Question';
import Step5Recommend from './pages/Step5Recommend';
import Step6Generate  from './pages/Step6Generate';
import { logout, oauthCallback } from './api/auth';
import './styles/global.css';

const VIEW = {
  MAIN:    'main',
  LOGIN:   'login',
  SIGNUP:  'signup',
  PROFILE: 'userProfile',
  FLOW:    'flow',
};

const STEP = {
  INPUT:     0,
  GROUP:     1,
  CV:        2,
  QUESTION:  3,
  RECOMMEND: 4,
  GENERATE:  5,
};

const TOKEN_KEY = 'accessToken';

export default function App() {
  const [view, setView] = useState(VIEW.MAIN);
  const [currentStep, setCurrentStep] = useState(STEP.INPUT);
  const [flowData, setFlowData] = useState({ inputData: null, groupData: null, questionData: null, recommendData: null });
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [oauthError, setOauthError] = useState('');

  const isLoggedIn = Boolean(accessToken);

  const handleLogin = (token) => {
    localStorage.setItem(TOKEN_KEY, token);
    setAccessToken(token);
    setView(VIEW.MAIN);
  };

  const handleLogout = async () => {
    try { await logout(); } catch { /* 무시 */ }
    localStorage.removeItem(TOKEN_KEY);
    setAccessToken(null);
    setView(VIEW.MAIN);
  };

  // client.js의 자동 갱신이 실패하면 강제 로그아웃
  useEffect(() => {
    const handler = () => {
      setAccessToken(null);
      setView(VIEW.LOGIN);
    };
    window.addEventListener('auth:logout', handler);
    return () => window.removeEventListener('auth:logout', handler);
  }, []);

  // 소셜 로그인 콜백 처리: 카카오에서 ?code=... 로 리다이렉트되면 토큰을 교환한다
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const provider = sessionStorage.getItem('pendingOAuthProvider');
    if (!code || !provider) return;

    sessionStorage.removeItem('pendingOAuthProvider');
    window.history.replaceState({}, '', window.location.pathname);

    oauthCallback(provider, code)
      .then((data) => handleLogin(data.accessToken))
      .catch((err) => {
        console.error('[OAuth 콜백 실패]', err);
        setOauthError(err.message || '소셜 로그인에 실패했습니다.');
        setView(VIEW.LOGIN);
      });
  }, []);  // 마운트 1회만 실행

  const handleStart = () => {
    if (!isLoggedIn) {
      setView(VIEW.LOGIN);
      return;
    }
    setView(VIEW.FLOW);
    setCurrentStep(STEP.INPUT);
  };

  const goNext = (data) => {
    if (data) setFlowData((prev) => ({ ...prev, ...data }));
    setCurrentStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const goPrev = () => setCurrentStep((s) => Math.max(s - 1, 0));

  const handleFinish = () => {
    setView(VIEW.MAIN);
  };

  const navbarProps = {
    isLoggedIn,
    onProfile: () => setView(VIEW.PROFILE),
    onLoginClick: () => setView(VIEW.LOGIN),
    onSignupClick: () => setView(VIEW.SIGNUP),
    onLogout: handleLogout,
  };

  if (view === VIEW.LOGIN) {
    return (
      <>
        <Navbar {...navbarProps} />
        <LoginPage
          onLogin={handleLogin}
          onGoSignup={() => setView(VIEW.SIGNUP)}
          oauthError={oauthError}
          onClearOauthError={() => setOauthError('')}
        />
      </>
    );
  }

  if (view === VIEW.SIGNUP) {
    return (
      <>
        <Navbar {...navbarProps} />
        <SignupPage onGoLogin={() => setView(VIEW.LOGIN)} />
      </>
    );
  }

  if (view === VIEW.MAIN) {
    return (
      <>
        <Navbar {...navbarProps} />
        <MainPage onStart={handleStart} />
      </>
    );
  }

  if (view === VIEW.PROFILE) {
    return (
      <>
        <Navbar {...navbarProps} />
        <UserProfilePage onSave={() => setView(VIEW.MAIN)} />
      </>
    );
  }

  // FLOW
  const renderStep = () => {
    if (currentStep === STEP.INPUT) {
      return (
        <Step1Input onNext={(data) => {
          const groupData = data.groups?.map((g, i) => ({
            id: `g${i}`,
            title: g.groupName,
            items: g.activities,
          })) ?? null;
          goNext({ inputData: { text: data.text, images: data.images }, groupData });
        }} />
      );
    }
    if (currentStep === STEP.GROUP) {
      return <Step2Group groups={flowData.groupData} onPrev={goPrev} onNext={goNext} />;
    }
    if (currentStep === STEP.CV) {
      const cvGroups = flowData.groupData?.map((g) => ({
        ...g,
        items: g.items.map((label, i) => ({ id: `${g.id}-i${i}`, label, checked: true })),
      }));
      return <Step3CV initialGroups={cvGroups} onPrev={goPrev} onNext={goNext} />;
    }
    if (currentStep === STEP.QUESTION) {
      return <Step4Question onPrev={goPrev} onNext={(data) => goNext({ questionData: data })} />;
    }
    if (currentStep === STEP.RECOMMEND) {
      return (
        <Step5Recommend
          questions={flowData.questionData?.questions}
          onPrev={goPrev}
          onNext={(data) => goNext({ recommendData: data })}
        />
      );
    }
    if (currentStep === STEP.GENERATE) {
      return (
        <Step6Generate
          questions={flowData.questionData?.questions}
          recommendData={flowData.recommendData}
          onPrev={goPrev}
          onFinish={handleFinish}
        />
      );
    }
    return null;
  };

  const currentTabId = STEPS[currentStep]?.id;

  return (
    <>
      <Navbar {...navbarProps} />
      <StepTabs currentStep={currentTabId} />
      <main className="page-layout" style={{ paddingTop: '0.5rem', paddingBottom: '3rem' }}>
        {renderStep()}
      </main>
    </>
  );
}
// ===================================================
// pages/MainPage.jsx
// 메인 랜딩 페이지
// - 히어로 섹션: 서비스 소개 + 무료로 시작하기 버튼
// - 특징 섹션: AI자동 생성, 다양한 템플릿, 간편한 다운로드, 빠른 제작
// - CTA 섹션: 지금 바로 시작하세요
// ===================================================

import React from 'react';
import './MainPage.css';

// ---------- 특징 카드 데이터 ----------
const FEATURES = [
  {
    icon: '✏️',
    title: 'AI자동 생성',
    desc: '입력한 정보를 바탕으로 AI가 최적화된 문구와 레이아웃을 자동으로 제안합니다.',
  },
  {
    icon: '▦',
    title: '다양한 템플릿',
    desc: '산업별, 직무별로 최적화된 전문 템플릿을 제공합니다.',
  },
  {
    icon: '⬇️',
    title: '간편한 다운로드',
    desc: 'PDF, Word 등 다양한 포맷으로 즉시 다운로드하여 사용할 수 있습니다.',
  },
  {
    icon: '⚡',
    title: '빠른 제작',
    desc: '10분 안에 완성도 높은 이력서를 제작할 수 있어 시간을 절약합니다.',
  },
];

export default function MainPage({ onStart }) {
  return (
    <div className="main-page">

      {/* ===== 히어로 섹션 ===== */}
      <section className="hero">
        <div className="hero-content page-layout">
          <div className="hero-text">
            <span className="hero-badge">AI기반 이력서 생성</span>
            <h1 className="hero-title">
              10분 안에<br />
              <span className="hero-title--accent">완벽한 이력서를</span><br />
              만드세요.
            </h1>
            <p className="hero-desc">
              첨삭한 편집 없이 간단한 정보 입력만으로 전문적인 이력서를 자동으로 생성합니다. 취업 성공률을 높이는 최적화된 자소서를 경험해보세요.
            </p>
            <button className="btn btn-dark hero-cta" onClick={onStart}>
              📄 무료로 시작하기
            </button>
          </div>
          {/* 히어로 이미지 영역 - 실제 이미지로 교체하세요 */}
          <div className="hero-image">
            <div className="hero-image-placeholder">📋</div>
          </div>
        </div>
      </section>

      {/* ===== 특징 섹션 ===== */}
      <section className="features">
        <div className="page-layout">
          <h2 className="features-title">왜 우리 서비스를 이용해야 할까요?</h2>
          <p className="features-desc">전문가 수준의 이력서를 누구나 쉽게 만들 수 있도록 설계된 강력한 기능들</p>
          <div className="features-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="feature-card">
                <span className="feature-icon">{f.icon}</span>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA 섹션 ===== */}
      <section className="cta">
        <div className="page-layout">
          <h2 className="cta-title">지금 바로 시작하세요</h2>
          <p className="cta-desc">10분이면 충분합니다.<br />당신의 경력을 돋보이게 만들 완벽한 이력서를 지금 만들어보세요.</p>
          <button className="btn cta-btn" onClick={onStart}>
            무료로 이력서 만들기
          </button>
        </div>
      </section>

    </div>
  );
}

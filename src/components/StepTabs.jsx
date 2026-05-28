// ===================================================
// components/StepTabs.jsx
// 상단 탭 바 - 묶기결과 / CV / 문항입력 / 추천 / 생성
// 자료입력 단계에서는 탭이 표시되지 않음
// ===================================================

import React from 'react';
import './StepTabs.css';

// 전체 스텝 목록 (App.jsx에서 인덱스 참조용)
export const STEPS = [
  { id: 'input',      label: '자료입력',  showTab: false },
  { id: 'group',      label: '묶기결과',  showTab: true },
  { id: 'cv',         label: 'CV',        showTab: true },
  { id: 'question',   label: '문항입력',  showTab: true },
  { id: 'recommend',  label: '추천',      showTab: true },
  { id: 'generate',   label: '생성',      showTab: true },
];

export default function StepTabs({ currentStep }) {
  // 자료입력 단계에서는 탭 숨김
  if (currentStep === 'input') return null;

  return (
    <div className="step-tabs page-layout">
      <div className="step-tabs-inner">
        {STEPS.filter((s) => s.showTab).map((step) => (
          <span
            key={step.id}
            className={`step-tab ${currentStep === step.id ? 'step-tab--active' : ''}`}
          >
            {step.label}
          </span>
        ))}
      </div>
    </div>
  );
}

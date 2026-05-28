// ===================================================
// pages/Step2Group.jsx
// [2단계] 유사 항목 묶기 결과 페이지
// - 그룹 헤더는 일반 텍스트 (파란 배경 없음)
// ===================================================

import React from 'react';
import './Step2Group.css';

const SAMPLE_GROUPS = [
  {
    id: 'g1',
    title: '유사항목 1',
    items: ['List item', 'List item', 'List item'],
  },
  {
    id: 'g2',
    title: '유사항목2',
    items: ['List item', 'List item', 'List item', 'List item', 'List item'],
  },
  {
    id: 'g3',
    title: '유사항목3',
    items: ['List item', 'List item', 'List item'],
  },
  {
    id: 'g4',
    title: '이미지 첨부',
    items: ['List item', 'List item'],
  },
];

export default function Step2Group({ groups = SAMPLE_GROUPS, onPrev, onNext }) {
  return (
    <div className="step2">
      <h2 className="page-title">유사 항목 묶기 결과</h2>
      <p className="page-desc">입력된 정보와 이미지를 유사한 항목으로 묶인 내용을 확인하세요.</p>

      <div className="step2-groups">
        {groups.map((group) => (
          <div key={group.id} className="step2-group">
            {/* 그룹 헤더 - 일반 텍스트 스타일 */}
            <div className="step2-group-header">{group.title}</div>
            <ul className="step2-group-list">
              {group.items.map((item, idx) => (
                <li key={idx} className="step2-group-item">{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="step-nav">
        <button className="btn btn-dark" onClick={onNext}>다음</button>
      </div>
    </div>
  );
}

// ===================================================
// pages/Step3CV.jsx
// [3단계] CV 구성 페이지
// - 각 유사 항목의 세부 활동에 체크박스로 포함/제외 선택
// - 선택 내용이 하단 CV 미리보기에 실시간 반영
// - CV 다운로드 버튼 (아이콘)
// ===================================================

import React, { useState } from 'react';
import './Step3CV.css';

// ---------- 임시 데이터 ----------
// 실제 연동 시 Step2에서 받은 groups 데이터로 교체하세요.
const SAMPLE_GROUPS = [
  {
    id: 'g1',
    title: '유사 항목1',
    items: [
      { id: 'i1', label: 'List item', checked: true },
      { id: 'i2', label: 'List item', checked: true },
      { id: 'i3', label: 'List item', checked: true },
    ],
  },
  {
    id: 'g2',
    title: '유사 항목2',
    items: [
      { id: 'i4', label: 'List item', checked: true },
      { id: 'i5', label: 'List item', checked: true },
      { id: 'i6', label: 'List item', checked: true },
      { id: 'i7', label: 'List item', checked: true },
      { id: 'i8', label: 'List item', checked: true },
    ],
  },
  {
    id: 'g3',
    title: '유사 항목3',
    items: [
      { id: 'i9',  label: 'List item', checked: true },
      { id: 'i10', label: 'List item', checked: true },
      { id: 'i11', label: 'List item', checked: true },
    ],
  },
  {
    id: 'g4',
    title: '이미지 파일',
    items: [
      { id: 'i12', label: 'List item', checked: true },
      { id: 'i13', label: 'List item', checked: true },
    ],
  },
];

// ---------- 유효성 오류 메시지 ----------
// 선택된 활동이 없을 때 표시
const ERROR_MSG = '선택된 활동이 없습니다.';

export default function Step3CV({ initialGroups = SAMPLE_GROUPS, onPrev, onNext }) {
  // 각 항목의 체크 상태를 관리
  const [groups, setGroups] = useState(initialGroups);

  // ---------- 체크박스 토글 ----------
  const handleToggle = (groupId, itemId) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.id !== groupId ? g :
        { ...g, items: g.items.map((item) =>
          item.id !== itemId ? item : { ...item, checked: !item.checked }
        )}
      )
    );
  };

  // 선택된 항목이 하나라도 있는지 확인
  const hasSelected = groups.some((g) => g.items.some((i) => i.checked));

  // ---------- CV 다운로드 (틀만) ----------
  // 실제 다운로드 로직을 여기에 연결하세요.
  const handleDownload = () => {
    alert('CV 다운로드 기능을 여기에 구현하세요.');
  };

  return (
    <div className="step3">
      <h2 className="page-title">CV구성</h2>

      {/* 체크박스 선택 영역 - 2열 그리드 */}
      <div className="step3-grid">
        {groups.map((group) => (
          <div key={group.id} className="step3-group">
            <p className="step3-group-title">{group.title}</p>
            <div className="step3-group-items">
              {group.items.map((item) => (
                <label key={item.id} className="step3-item">
                  <span className="step3-item-label">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => handleToggle(group.id, item.id)}
                    className="step3-checkbox"
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* CV 미리보기 영역 */}
      <div className="step3-preview-section">
        <p className="step3-preview-label">CV 미리보기</p>
        <div className="step3-preview">
          <h3 className="step3-preview-title">Curriculum Vitae</h3>
          {groups.map((group) => {
            const selected = group.items.filter((i) => i.checked);
            if (selected.length === 0) return null;
            return (
              <div key={group.id} className="step3-preview-group">
                <p className="step3-preview-group-title">{group.title}</p>
                <ul className="step3-preview-list">
                  {selected.map((item) => (
                    <li key={item.id}>{item.label}</li>
                  ))}
                </ul>
              </div>
            );
          })}

          {/* 선택 항목 없을 때 오류 */}
          {!hasSelected && (
            <div className="error-box" style={{ marginTop: '12px' }}>{ERROR_MSG}</div>
          )}
        </div>
      </div>

      {/* 다운로드 버튼 */}
      <button className="step3-download-btn" onClick={handleDownload} title="CV 다운로드">
        ⬇
      </button>

      {/* 이전 / 다음 버튼 */}
      <div className="step-nav">
        <button className="btn btn-outline" onClick={onPrev}>이전</button>
        <button className="btn btn-dark" onClick={onNext} disabled={!hasSelected}>다음</button>
      </div>
    </div>
  );
}

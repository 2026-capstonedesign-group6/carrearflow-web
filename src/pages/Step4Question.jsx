// ===================================================
// pages/Step4Question.jsx
// [4단계] 자소서 문항 입력 페이지
// - 문항 동적 추가/삭제 (모든 문항 삭제 가능)
// - 휴지통 아이콘 버튼
// ===================================================

import React, { useState } from 'react';
import './Step4Question.css';

export default function Step4Question({ onPrev, onNext }) {
  const [questions, setQuestions] = useState([
    { id: crypto.randomUUID(), value: '' },
    { id: crypto.randomUUID(), value: '' },
  ]);

  // ---------- 문항 추가 ----------
  const handleAddQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      { id: crypto.randomUUID(), value: '' },
    ]);
  };

  // ---------- 문항 삭제 ----------
  const handleDeleteQuestion = (id) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  // ---------- 문항 내용 수정 ----------
  const handleChangeQuestion = (id, value) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, value } : q))
    );
  };

  return (
    <div className="step4">
      <h2 className="page-title">자소서 문항 입력</h2>
      <p className="page-desc">문항을 입력하세요.</p>

      {/* 문항 추가 버튼 - 상단 */}
      <button className="btn btn-default step4-add-btn" onClick={handleAddQuestion}>
        문항 추가
      </button>

      {/* 문항 목록 */}
      <div className="step4-questions">
        {questions.map((q, idx) => (
          <div key={q.id} className="step4-question-block">
            {/* 문항 번호 + 휴지통 버튼 */}
            <div className="step4-question-header">
              <span className="step4-question-number">문항{idx + 1}</span>
              <button
                className="step4-trash-btn"
                onClick={() => handleDeleteQuestion(q.id)}
                title="삭제"
              >
                🗑
              </button>
            </div>

            {/* 문항 입력 textarea */}
            <textarea
              className="textarea step4-question-textarea"
              placeholder={`문항${idx + 1}`}
              value={q.value}
              onChange={(e) => handleChangeQuestion(q.id, e.target.value)}
            />
          </div>
        ))}
      </div>

      {/* 이전 / 다음 버튼 */}
      <div className="step-nav">
        <button className="btn btn-outline" onClick={onPrev}>이전</button>
        <button className="btn btn-dark" onClick={() => onNext?.({ questions })}>
          다음
        </button>
      </div>
    </div>
  );
}

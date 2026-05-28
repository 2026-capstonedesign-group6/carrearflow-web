// ===================================================
// pages/Step6Generate.jsx
// [6단계] 자소서 본문 생성 페이지
// - "생성" 버튼으로 AI 자소서 본문 생성
// - 문항별 생성된 자소서 표시 + 개별 다운로드 버튼
// - 완료 버튼으로 플로우 종료
// ===================================================

import React, { useState } from 'react';
import { generateEssay } from '../api/ai.js';
import './Step6Generate.css';

export default function Step6Generate({ questions, recommendData, onPrev, onFinish }) {
  const [results, setResults] = useState(() => {
    const qs = questions || [];
    return qs.length > 0
      ? qs.map((q, i) => ({ id: q.id, label: `문항${i + 1}`, questionText: q.value, content: '', isGenerated: false }))
      : [{ id: 'q1', label: '문항1', questionText: '', content: '', isGenerated: false }];
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // ---------- 자소서 생성 ----------
  const handleGenerate = async () => {
    setIsLoading(true);
    setError('');
    try {
      const newResults = await Promise.all(
        results.map(async (r) => {
          const recommend = (recommendData || []).find((rd) => rd.id === r.id);
          const selectedIds = (recommend?.items || []).filter((i) => i.checked).map((i) => i.id);
          const res = await generateEssay(r.questionText, selectedIds);
          return { ...r, content: res.essay, isGenerated: true };
        })
      );
      setResults(newResults);
    } catch (e) {
      setError(e.message || '자소서 생성에 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  // ---------- 개별 다운로드 ----------
  const handleDownload = (result) => {
    const blob = new Blob([result.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.label}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // ---------- 내용 직접 수정 ----------
  const handleContentChange = (id, value) => {
    setResults((prev) =>
      prev.map((r) => (r.id === id ? { ...r, content: value } : r))
    );
  };

  return (
    <div className="step6">
      <h2 className="page-title">자소서 본문 생성</h2>
      <p className="page-desc">생성버튼을 눌러 AI가 생성한 본문을 확인하세요.</p>

      {/* 생성 버튼 */}
      <button
        className="btn btn-default step6-generate-btn"
        onClick={handleGenerate}
        disabled={isLoading}
      >
        {isLoading ? '생성 중...' : '생성'}
      </button>
      {error && <div className="error-box">{error}</div>}

      {/* 문항별 결과 목록 */}
      <div className="step6-results">
        {results.map((result) => (
          <div key={result.id} className="step6-result-block">
            {/* 문항 라벨 */}
            <p className="step6-result-label">{result.label}</p>

            {/* 생성된 자소서 내용 (수정 가능) */}
            <input
              className="input step6-result-input"
              value={result.content}
              placeholder="생성 버튼을 눌러 자소서를 생성하세요."
              onChange={(e) => handleContentChange(result.id, e.target.value)}
              readOnly={!result.isGenerated}
            />

            {/* 개별 다운로드 버튼 */}
            <button
              className="step6-download-btn"
              onClick={() => handleDownload(result)}
              disabled={!result.isGenerated}
              title={`${result.label} 다운로드`}
            >
              ⬇
            </button>
          </div>
        ))}
      </div>

      {/* 이전 / 완료 버튼 */}
      <div className="step-nav">
        <button className="btn btn-outline" onClick={onPrev}>이전</button>
        <button className="btn btn-dark" onClick={onFinish}>완료</button>
      </div>
    </div>
  );
}

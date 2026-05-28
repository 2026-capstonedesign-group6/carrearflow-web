// ===================================================
// pages/Step5Recommend.jsx
// [5단계] 추천 페이지
// - 키워드 생성: 역량 키워드 선택 + 커스텀 키워드 추가
// - 문항별 활동 추천: 체크박스 + 유사도%
// ===================================================

import React, { useState } from 'react';
import { recommendActivities } from '../api/ai.js';
import { listExperiences } from '../api/experiences.js';
import './Step5Recommend.css';

// ---------- 키워드 목록 ----------
// 키워드를 추가/수정하려면 이 배열을 바꾸세요.
const KEYWORD_OPTIONS = [
  '협업', '팀워크', '조율', '문제해결', '분석력', '창의성', '논리적', '개선', '기술역량', '개발',
  '리더십', '의사결정', '조직 관리', '멘토링', '생산성', '최적화', '자기계발', '학습능력', '적응력', '도전정신',
];

// ---------- 임시 추천 데이터 ----------
const SAMPLE_RECOMMENDATIONS = [
  {
    id: 'q1',
    questionLabel: '문항 1',
    questionHint: '문항 입력번호에 대한 입력된 값',
    items: [
      { id: 'r1', label: 'List item', score: 100, checked: true },
      { id: 'r2', label: 'List item', score: 100, checked: true },
      { id: 'r3', label: 'List item', score: 100, checked: true },
      { id: 'r4', label: 'List item', score: 100, checked: true },
    ],
  },
  {
    id: 'q2',
    questionLabel: '문항 2',
    questionHint: '문항 입력번호에 대한 입력된 값',
    items: [
      { id: 'r5', label: 'List item', score: 100, checked: true },
      { id: 'r6', label: 'List item', score: 100, checked: true },
      { id: 'r7', label: 'List item', score: 100, checked: true },
      { id: 'r8', label: 'List item', score: 100, checked: true },
    ],
  },
];

export default function Step5Recommend({ questions, onPrev, onNext }) {
  // ---------- 키워드 상태 ----------
  const [selectedKeywords, setSelectedKeywords] = useState(['협업', '팀워크', '리더십', '도전정신']);
  const [customKeyword, setCustomKeyword] = useState('');
  const [customKeywords, setCustomKeywords] = useState([]);

  // ---------- 추천 상태 ----------
  const [recommendations, setRecommendations] = useState(SAMPLE_RECOMMENDATIONS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ---------- 키워드 토글 ----------
  const handleKeywordToggle = (keyword) => {
    setSelectedKeywords((prev) =>
      prev.includes(keyword)
        ? prev.filter((k) => k !== keyword)
        : [...prev, keyword]
    );
  };

  // ---------- 커스텀 키워드 추가 ----------
  const handleAddCustomKeyword = () => {
    const trimmed = customKeyword.trim();
    if (!trimmed || customKeywords.includes(trimmed)) return;
    setCustomKeywords((prev) => [...prev, trimmed]);
    setCustomKeyword('');
  };

  // ---------- 추천 체크박스 토글 ----------
  const handleToggle = (questionId, itemId) => {
    setRecommendations((prev) =>
      prev.map((q) =>
        q.id !== questionId ? q : {
          ...q,
          items: q.items.map((item) =>
            item.id !== itemId ? item : { ...item, checked: !item.checked }
          ),
        }
      )
    );
  };

  // ---------- 추천 생성 ----------
  const handleGenerate = async () => {
    const activeQuestions = (questions || []).filter((q) => q.value.trim());
    if (activeQuestions.length === 0) {
      setError('문항이 없습니다. 이전 단계에서 문항을 입력해주세요.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const expData = await listExperiences();
      const expList = expData.content || [];
      if (expList.length === 0) {
        setError('등록된 경험이 없습니다. 사용자 정보에서 경험을 먼저 추가해주세요.');
        setLoading(false);
        return;
      }
      const expIds = expList.map((e) => e.id);
      const expTitleMap = Object.fromEntries(expList.map((e) => [e.id, e.title]));
      const filled = await Promise.all(
        activeQuestions.map(async (q, idx) => {
          const res = await recommendActivities(q.value, expIds);
          return {
            id: q.id,
            questionLabel: `문항 ${idx + 1}`,
            questionHint: q.value,
            items: (res.recommendations || []).map((r) => ({
              id: r.experienceId,
              label: expTitleMap[r.experienceId] ?? `경험 ${r.experienceId}`,
              score: r.relevance,
              checked: true,
            })),
          };
        })
      );
      setRecommendations(filled);
    } catch (e) {
      setError(e.message || '추천 생성에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="step5">

      {/* ===== 키워드 생성 섹션 ===== */}
      <div className="step5-keyword-section">
        <h2 className="page-title">키워드 생성</h2>
        <p className="page-desc">경험과 관련된 역량 키워드를 선택하세요. 자소서 문항에 맞는 경험을 추천할 때 활용됩니다.</p>

        {/* 선택된 키워드 태그 */}
        <div className="step5-selected-tags">
          {selectedKeywords.map((k) => (
            <span key={k} className="step5-tag step5-tag--selected">{k}</span>
          ))}
          {customKeywords.map((k) => (
            <span key={k} className="step5-tag step5-tag--selected">{k}</span>
          ))}
        </div>

        {/* 키워드 선택 */}
        <p className="step5-subsection-label">키워드 선택</p>
        <div className="step5-keyword-grid">
          {KEYWORD_OPTIONS.map((keyword) => (
            <button
              key={keyword}
              className={`step5-keyword-btn ${selectedKeywords.includes(keyword) ? 'step5-keyword-btn--active' : ''}`}
              onClick={() => handleKeywordToggle(keyword)}
            >
              {keyword}
            </button>
          ))}
        </div>

        {/* 커스텀 키워드 */}
        <p className="step5-subsection-label">커스텀 키워드</p>
        <div className="step5-custom-row">
          <input
            className="input step5-custom-input"
            placeholder="직접 입력하여 추가"
            value={customKeyword}
            onChange={(e) => setCustomKeyword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddCustomKeyword()}
          />
          <button className="btn btn-default" onClick={handleAddCustomKeyword}>+ 추가</button>
        </div>
      </div>

      {/* ===== 문항별 활동 추천 섹션 ===== */}
      <div className="step5-recommend-section">
        <h2 className="page-title">문항별 활동 추천</h2>
        <p className="page-desc">추천 생성 버튼을 누르면 활동 목록 기준으로 고정 패턴의 더미 추천이 채워집니다.</p>

        <button className="btn btn-default step5-generate-btn" onClick={handleGenerate} disabled={loading}>
          {loading ? '추천 생성 중...' : '추천 생성 / 새로고침'}
        </button>
        {error && <div className="error-box">{error}</div>}

        {recommendations.map((q) => (
          <div key={q.id} className="step5-question-block">
            <p className="step5-question-label">{q.questionLabel}</p>
            <p className="step5-question-hint">{q.questionHint}</p>
            <div className="step5-items">
              {q.items.map((item) => (
                <label key={item.id} className="step5-item">
                  <span className="step5-item-label">{item.label}</span>
                  <div className="step5-item-right">
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => handleToggle(q.id, item.id)}
                      className="step5-checkbox"
                    />
                    <span className="step5-score">{item.score}%</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* 이전 / 다음 버튼 */}
      <div className="step-nav">
        <button className="btn btn-outline" onClick={onPrev}>이전</button>
        <button className="btn btn-dark" onClick={() => onNext?.(recommendations)}>다음</button>
      </div>
    </div>
  );
}

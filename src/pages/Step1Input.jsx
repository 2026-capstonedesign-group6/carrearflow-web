// ===================================================
// pages/Step1Input.jsx
// [1단계] 지원 자료 입력 페이지
// - 텍스트 입력 (활동, 프로젝트 등)
// - 이미지 최대 8장 첨부
// - 유효성 검사: 텍스트 또는 이미지 하나 이상 필수
// ===================================================

import React, { useState, useRef } from 'react';
import { groupActivities } from '../api/ai.js';
import './Step1Input.css';

// ---------- 설정 ----------
const MAX_IMAGES = 8; // 최대 첨부 이미지 수

export default function Step1Input({ onNext }) {
  // ---------- 상태 ----------
  const [text, setText] = useState('');           // 입력 텍스트
  const [images, setImages] = useState([]);       // 첨부 이미지 목록 { id, url, file }
  const [error, setError] = useState('');         // 유효성 오류 메시지
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  // ---------- 이미지 추가 ----------
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const remaining = MAX_IMAGES - images.length;
    const added = files.slice(0, remaining).map((file) => ({
      id: crypto.randomUUID(),
      url: URL.createObjectURL(file),
      file,
    }));
    setImages((prev) => [...prev, ...added]);
    // 같은 파일을 다시 선택할 수 있도록 초기화
    e.target.value = '';
  };

  // ---------- 이미지 삭제 ----------
  const handleDeleteImage = (id) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  // ---------- 다음 버튼 ----------
  const handleNext = async () => {
    if (!text.trim() && images.length === 0) {
      setError('텍스트 또는 이미지를 하나 이상 입력해 주세요.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await groupActivities(text, images);
      onNext?.({ text, images, groups: data.groups });
    } catch (e) {
      setError(e.message || 'AI 처리 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="step1">
      {/* 페이지 제목 */}
      <h2 className="page-title">지원 자료 입력</h2>
      <p className="page-desc">텍스트와 이미지를 함께 첨부할 수 있습니다.</p>

      {/* 텍스트 입력 영역 */}
      <textarea
        className="textarea step1-textarea"
        placeholder="활동, 프로젝트, 수상, 역할 등을 줄바꿈으로 입력해 보세요."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      {/* 이미지 첨부 영역 */}
      <div className="step1-image-section">
        <p className="step1-image-label">
          이미지 첨부
          <span className="step1-image-hint">
            최대 {MAX_IMAGES}장 권장· 로컬에서만 미리보기됩니다.
          </span>
        </p>

        {/* 파일 선택 버튼 */}
        <button
          className="btn btn-default"
          onClick={() => fileInputRef.current?.click()}
          disabled={images.length >= MAX_IMAGES}
        >
          파일 선택
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={handleFileChange}
        />

        {/* 이미지 미리보기 그리드 */}
        <div className="step1-image-grid">
          {images.length === 0 ? (
            /* 이미지 없을 때 빈 플레이스홀더 */
            <div className="step1-image-placeholder">
              <span className="step1-image-icon">🖼</span>
            </div>
          ) : (
            images.map((img) => (
              <div key={img.id} className="step1-image-item">
                <img src={img.url} alt="첨부 이미지" className="step1-image-thumb" />
                <button
                  className="btn btn-delete"
                  onClick={() => handleDeleteImage(img.id)}
                >
                  삭제
                </button>
              </div>
            ))
          )}
        </div>

        <p className="step1-image-count">
          {images.length === 0 ? '첨부된 이미지가 없습니다.' : `${images.length}장 첨부됨`}
        </p>
      </div>

      {/* 유효성 오류 메시지 */}
      {error && <div className="error-box">{error}</div>}

      {/* 다음 버튼 */}
      <div className="step-nav">
        <button className="btn btn-dark" onClick={handleNext} disabled={loading}>
          {loading ? '분석 중...' : '다음'}
        </button>
      </div>
    </div>
  );
}

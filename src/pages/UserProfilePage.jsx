// ===================================================
// pages/UserProfilePage.jsx
// 사용자 정보 입력 페이지
// - 인적사항, 학력, 경력사항, 어학, 교육/연수
// - 기타활동, 수상내역, 자격증, 병역, 가족사항
// - STAR기법, 기술 스택
// 각 섹션은 + 추가 버튼으로 행 추가 가능
// ===================================================

import React, { useState, useEffect, useCallback } from 'react';
import { getProfile, updateProfile } from '../api/profile.js';
import { listExperiences, getExperience, createExperience, updateExperience, deleteExperience } from '../api/experiences.js';
import './UserProfilePage.css';

// ---------- 유틸: 새 행 생성 ----------
const newRow = (fields) => {
  const row = { id: crypto.randomUUID() };
  fields.forEach((f) => (row[f] = ''));
  return row;
};
const newEducationRow = () => ({ id: crypto.randomUUID(), schoolName: '', major: '', level: '', startDate: '', endDate: '', isAttending: false });
const newCareerRow = () => ({ id: crypto.randomUUID(), companyName: '', position: '', description: '', startDate: '', endDate: '', isCurrent: false });

export default function UserProfilePage({ onSave }) {

  const [activeTab, setActiveTab] = useState(0);

  // ===== 사용자 경험 (탭 1) =====
  const [experiences, setExperiences] = useState([]);
  const [expLoading, setExpLoading] = useState(false);
  const [expError, setExpError] = useState('');
  const [savingExpId, setSavingExpId] = useState(null);

  const loadExperiences = useCallback(async () => {
    setExpLoading(true);
    setExpError('');
    try {
      const res = await listExperiences();
      const summaries = res.content || [];
      const full = await Promise.all(summaries.map((s) => getExperience(s.id)));
      setExperiences(full.map((e) => ({ ...e, _localId: e.id })));
    } catch (e) {
      setExpError(e.message || '경험 목록을 불러오지 못했습니다.');
    } finally {
      setExpLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 1) loadExperiences();
  }, [activeTab, loadExperiences]);

  const handleExpAdd = () => {
    setExperiences((prev) => [
      ...prev,
      { _localId: crypto.randomUUID(), id: null, title: '', situation: '', task: '', action: '', result: '' },
    ]);
  };

  const handleExpChange = (localId, field, value) => {
    setExperiences((prev) => prev.map((e) => e._localId === localId ? { ...e, [field]: value } : e));
  };

  const handleExpSave = async (exp) => {
    setSavingExpId(exp._localId);
    setExpError('');
    try {
      const body = { title: exp.title, situation: exp.situation, task: exp.task, action: exp.action, result: exp.result };
      if (exp.id) {
        await updateExperience(exp.id, body);
      } else {
        const res = await createExperience(body);
        setExperiences((prev) => prev.map((e) => e._localId === exp._localId ? { ...e, id: res.data?.id } : e));
      }
    } catch (e) {
      setExpError(e.message || '저장에 실패했습니다.');
    } finally {
      setSavingExpId(null);
    }
  };

  const handleExpDelete = async (exp) => {
    if (exp.id) {
      try {
        await deleteExperience(exp.id);
      } catch (e) {
        setExpError(e.message || '삭제에 실패했습니다.');
        return;
      }
    }
    setExperiences((prev) => prev.filter((e) => e._localId !== exp._localId));
  };

  // ===== 인적사항 (단일) =====
  const [personal, setPersonal] = useState({ name: '', phone: '', birthDate: '', address: '' });

  // ===== 학력 =====
  const [educations, setEducations] = useState([newEducationRow()]);

  // ===== 경력사항 =====
  const [careers, setCareers] = useState([newCareerRow()]);

  // ===== 어학 =====
  const [languageCertificates, setLanguageCertificates] = useState([
    newRow(['language', 'examName', 'score', 'examDate']),
  ]);

  // ===== 교육/연수 =====
  const [trainings, setTrainings] = useState([
    newRow(['courseName', 'instituteName', 'startDate', 'endDate']),
  ]);

  // ===== 기타활동 =====
  const [otherActivities, setOtherActivities] = useState([
    newRow(['content', 'organizationName', 'startDate', 'endDate']),
  ]);

  // ===== 수상내역 =====
  const [awards, setAwards] = useState([
    newRow(['awardTitle', 'organizationName', 'startDate', 'endDate']),
  ]);

  // ===== 자격증 =====
  const [licenses, setLicenses] = useState([
    newRow(['licenseName', 'licenseNumber', 'grade', 'issuingOrganization']),
  ]);

  // ===== 병역 (단일) =====
  const [military, setMilitary] = useState({ startDate: '', endDate: '', militaryType: '', exemptionReason: '' });

  // ===== 가족사항 =====
  const [familyMembers, setFamilyMembers] = useState([
    newRow(['relation', 'name', 'birthYear', 'occupation']),
  ]);

  const [saving, setSaving] = useState(false);

  // ---------- 초기 로드 ----------
  useEffect(() => {
    getProfile().then((data) => {
      if (!data) return;
      if (data.name) setPersonal({ name: data.name ?? '', phone: data.phone ?? '', birthDate: data.birthDate ?? '', address: data.address ?? '' });
      if (data.educations?.length) setEducations(data.educations.map((e) => ({ id: crypto.randomUUID(), schoolName: e.schoolName ?? '', major: e.major ?? '', level: e.level ?? '', startDate: e.startDate ?? '', endDate: e.endDate ?? '', isAttending: !!e.isAttending })));
      if (data.careers?.length) setCareers(data.careers.map((c) => ({ id: crypto.randomUUID(), companyName: c.companyName ?? '', position: c.position ?? '', description: c.description ?? '', startDate: c.startDate ?? '', endDate: c.endDate ?? '', isCurrent: !!c.isCurrent })));
      if (data.languageCertificates?.length) setLanguageCertificates(data.languageCertificates.map((l) => ({ id: crypto.randomUUID(), language: l.language ?? '', examName: l.examName ?? '', score: l.score ?? '', examDate: l.examDate ?? '' })));
      if (data.trainings?.length) setTrainings(data.trainings.map((t) => ({ id: crypto.randomUUID(), courseName: t.courseName ?? '', instituteName: t.instituteName ?? '', startDate: t.startDate ?? '', endDate: t.endDate ?? '' })));
      if (data.otherActivities?.length) setOtherActivities(data.otherActivities.map((a) => ({ id: crypto.randomUUID(), content: a.content ?? '', organizationName: a.organizationName ?? '', startDate: a.startDate ?? '', endDate: a.endDate ?? '' })));
      if (data.awards?.length) setAwards(data.awards.map((a) => ({ id: crypto.randomUUID(), awardTitle: a.awardTitle ?? '', organizationName: a.organizationName ?? '', startDate: a.startDate ?? '', endDate: a.endDate ?? '' })));
      if (data.licenses?.length) setLicenses(data.licenses.map((l) => ({ id: crypto.randomUUID(), licenseName: l.licenseName ?? '', licenseNumber: l.licenseNumber ?? '', grade: l.grade ?? '', issuingOrganization: l.issuingOrganization ?? '' })));
      if (data.familyMembers?.length) setFamilyMembers(data.familyMembers.map((f) => ({ id: crypto.randomUUID(), relation: f.relation ?? '', name: f.name ?? '', birthYear: f.birthYear ?? '', occupation: f.occupation ?? '' })));
      if (data.military) setMilitary({ startDate: data.military.startDate ?? '', endDate: data.military.endDate ?? '', militaryType: data.military.militaryType ?? '', exemptionReason: data.military.exemptionReason ?? '' });
    }).catch(() => {});
  }, []);

  // ---------- 공통 핸들러 ----------
  const handleChange = (setter, id, field, value) =>
    setter((prev) => prev.map((row) => row.id === id ? { ...row, [field]: value } : row));
  const handleDelete = (setter, id) => setter((prev) => prev.filter((row) => row.id !== id));

  // ---------- 저장 ----------
  const handleSave = async () => {
    setSaving(true);
    try {
      const strip = ({ id, ...rest }) => rest;
      await updateProfile({
        name: personal.name || null,
        phone: personal.phone || null,
        birthDate: personal.birthDate || null,
        address: personal.address || null,
        educations: educations.map(strip),
        careers: careers.map(strip),
        languageCertificates: languageCertificates.map(strip),
        trainings: trainings.map(strip),
        otherActivities: otherActivities.map(strip),
        awards: awards.map(strip),
        licenses: licenses.map(strip),
        familyMembers: familyMembers.map(strip),
        military: { startDate: military.startDate || null, endDate: military.endDate || null, militaryType: military.militaryType || null, exemptionReason: military.exemptionReason || null },
      });
      onSave?.();
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page page-layout">

      {/* ===== 탭 ===== */}
      <div className="profile-tabs">
        <button className={`profile-tab ${activeTab === 0 ? 'profile-tab--active' : ''}`} onClick={() => setActiveTab(0)}>사용자 정보입력</button>
        <button className={`profile-tab ${activeTab === 1 ? 'profile-tab--active' : ''}`} onClick={() => setActiveTab(1)}>사용자 경험</button>
      </div>

      {/* ===== 탭 1: 사용자 경험 ===== */}
      {activeTab === 1 && (
        <div className="profile-experience-tab">
          <div className="profile-section-header">
            <h3 className="profile-section-title">사용자 경험 (STAR 기법)</h3>
            <button className="btn btn-default profile-add-btn" onClick={handleExpAdd}>+ 추가</button>
          </div>
          <p className="profile-section-desc">자소서 AI 추천에 활용할 경험을 STAR 형식으로 입력하세요. 항목별로 저장됩니다.</p>

          {expLoading && <p className="profile-loading">불러오는 중...</p>}
          {expError && <div className="error-box">{expError}</div>}

          {experiences.map((exp) => (
            <div key={exp._localId} className="profile-exp-row">
              <div className="profile-field">
                <label>제목</label>
                <input className="input" placeholder="경험 제목 (예: 캡스톤 팀 리더)" value={exp.title} onChange={(e) => handleExpChange(exp._localId, 'title', e.target.value)} />
              </div>
              <div className="profile-grid-2">
                <div className="profile-field">
                  <label>Situation (상황)</label>
                  <textarea className="input" rows={3} placeholder="어떤 상황이었나요?" value={exp.situation} onChange={(e) => handleExpChange(exp._localId, 'situation', e.target.value)} />
                </div>
                <div className="profile-field">
                  <label>Task (과제)</label>
                  <textarea className="input" rows={3} placeholder="어떤 과제가 있었나요?" value={exp.task} onChange={(e) => handleExpChange(exp._localId, 'task', e.target.value)} />
                </div>
                <div className="profile-field">
                  <label>Action (행동)</label>
                  <textarea className="input" rows={3} placeholder="어떤 행동을 했나요?" value={exp.action} onChange={(e) => handleExpChange(exp._localId, 'action', e.target.value)} />
                </div>
                <div className="profile-field">
                  <label>Result (결과)</label>
                  <textarea className="input" rows={3} placeholder="어떤 결과를 얻었나요?" value={exp.result} onChange={(e) => handleExpChange(exp._localId, 'result', e.target.value)} />
                </div>
              </div>
              <div className="profile-exp-actions">
                <button className="btn btn-dark" onClick={() => handleExpSave(exp)} disabled={savingExpId === exp._localId}>
                  {savingExpId === exp._localId ? '저장 중...' : (exp.id ? '수정 저장' : '저장')}
                </button>
                <button className="profile-trash-btn" onClick={() => handleExpDelete(exp)}>🗑</button>
              </div>
            </div>
          ))}

          {!expLoading && experiences.length === 0 && (
            <p className="profile-empty">등록된 경험이 없습니다. "+ 추가" 버튼으로 경험을 추가하세요.</p>
          )}
        </div>
      )}

      {/* ===== 탭 0: 사용자 정보 ===== */}
      {activeTab === 0 && <>

      {/* ===== 인적사항 ===== */}
      <section className="profile-section">
        <h3 className="profile-section-title">인적사항</h3>
        <p className="profile-section-desc">기본 개인정보를 입력하세요.</p>
        <div className="profile-grid-4">
          <div className="profile-field"><label>이름</label><input className="input" placeholder="입력" value={personal.name} onChange={(e) => setPersonal({ ...personal, name: e.target.value })} /></div>
          <div className="profile-field"><label>생년월일</label><input className="input" type="date" value={personal.birthDate} onChange={(e) => setPersonal({ ...personal, birthDate: e.target.value })} /></div>
          <div className="profile-field"><label>전화</label><input className="input" placeholder="010-0000-0000" value={personal.phone} onChange={(e) => setPersonal({ ...personal, phone: e.target.value })} /></div>
          <div className="profile-field"><label>주소</label><input className="input" placeholder="입력" value={personal.address} onChange={(e) => setPersonal({ ...personal, address: e.target.value })} /></div>
        </div>
      </section>

      {/* ===== 학력 ===== */}
      <section className="profile-section">
        <div className="profile-section-header">
          <h3 className="profile-section-title">학력</h3>
          <button className="btn btn-default profile-add-btn" onClick={() => setEducations((prev) => [...prev, newEducationRow()])}>+ 추가</button>
        </div>
        <p className="profile-section-desc">학력 정보를 입력하세요.</p>
        {educations.map((row) => (
          <div key={row.id} className="profile-row">
            <div className="profile-grid-5">
              <div className="profile-field"><label>학교명</label><input className="input" placeholder="입력" value={row.schoolName} onChange={(e) => handleChange(setEducations, row.id, 'schoolName', e.target.value)} /></div>
              <div className="profile-field"><label>전공</label><input className="input" placeholder="입력" value={row.major} onChange={(e) => handleChange(setEducations, row.id, 'major', e.target.value)} /></div>
              <div className="profile-field"><label>학력구분</label>
                <select className="input" value={row.level} onChange={(e) => handleChange(setEducations, row.id, 'level', e.target.value)}>
                  <option value="">선택</option>
                  <option value="HIGH_SCHOOL">고등학교</option>
                  <option value="BACHELOR">학사</option>
                  <option value="MASTER">석사</option>
                  <option value="DOCTOR">박사</option>
                </select>
              </div>
              <div className="profile-field"><label>입학일</label><input className="input" type="date" value={row.startDate} onChange={(e) => handleChange(setEducations, row.id, 'startDate', e.target.value)} /></div>
              <div className="profile-field"><label>졸업일</label><input className="input" type="date" value={row.endDate} onChange={(e) => handleChange(setEducations, row.id, 'endDate', e.target.value)} /></div>
            </div>
            <div className="profile-field profile-field--inline">
              <input type="checkbox" id={`attend-${row.id}`} checked={row.isAttending} onChange={(e) => handleChange(setEducations, row.id, 'isAttending', e.target.checked)} />
              <label htmlFor={`attend-${row.id}`}>재학중</label>
            </div>
            <button className="profile-trash-btn" onClick={() => handleDelete(setEducations, row.id)}>🗑</button>
          </div>
        ))}
      </section>

      {/* ===== 경력사항 ===== */}
      <section className="profile-section">
        <div className="profile-section-header">
          <h3 className="profile-section-title">경력사항</h3>
          <button className="btn btn-default profile-add-btn" onClick={() => setCareers((prev) => [...prev, newCareerRow()])}>+ 추가</button>
        </div>
        <p className="profile-section-desc">경력사항을 입력하세요.</p>
        {careers.map((row) => (
          <div key={row.id} className="profile-row">
            <div className="profile-grid-4">
              <div className="profile-field"><label>회사명</label><input className="input" placeholder="입력" value={row.companyName} onChange={(e) => handleChange(setCareers, row.id, 'companyName', e.target.value)} /></div>
              <div className="profile-field"><label>직위</label><input className="input" placeholder="입력" value={row.position} onChange={(e) => handleChange(setCareers, row.id, 'position', e.target.value)} /></div>
              <div className="profile-field"><label>시작일</label><input className="input" type="date" value={row.startDate} onChange={(e) => handleChange(setCareers, row.id, 'startDate', e.target.value)} /></div>
              <div className="profile-field"><label>종료일</label><input className="input" type="date" value={row.endDate} onChange={(e) => handleChange(setCareers, row.id, 'endDate', e.target.value)} /></div>
            </div>
            <div className="profile-field"><label>담당업무</label><input className="input" placeholder="입력" value={row.description} onChange={(e) => handleChange(setCareers, row.id, 'description', e.target.value)} /></div>
            <div className="profile-field profile-field--inline">
              <input type="checkbox" id={`current-${row.id}`} checked={row.isCurrent} onChange={(e) => handleChange(setCareers, row.id, 'isCurrent', e.target.checked)} />
              <label htmlFor={`current-${row.id}`}>재직중</label>
            </div>
            <button className="profile-trash-btn" onClick={() => handleDelete(setCareers, row.id)}>🗑</button>
          </div>
        ))}
      </section>

      {/* ===== 어학 ===== */}
      <section className="profile-section">
        <div className="profile-section-header">
          <h3 className="profile-section-title">어학</h3>
          <button className="btn btn-default profile-add-btn" onClick={() => setLanguageCertificates((prev) => [...prev, newRow(['language', 'examName', 'score', 'examDate'])])}>+ 추가</button>
        </div>
        <p className="profile-section-desc">기타 관련 언어 정보를 입력하세요.</p>
        {languageCertificates.map((row) => (
          <div key={row.id} className="profile-row">
            <div className="profile-grid-4">
              <div className="profile-field"><label>외국어</label><input className="input" placeholder="입력" value={row.language} onChange={(e) => handleChange(setLanguageCertificates, row.id, 'language', e.target.value)} /></div>
              <div className="profile-field"><label>시험명</label><input className="input" placeholder="입력" value={row.examName} onChange={(e) => handleChange(setLanguageCertificates, row.id, 'examName', e.target.value)} /></div>
              <div className="profile-field"><label>점수</label><input className="input" placeholder="입력" value={row.score} onChange={(e) => handleChange(setLanguageCertificates, row.id, 'score', e.target.value)} /></div>
              <div className="profile-field"><label>시험일</label><input className="input" type="date" value={row.examDate} onChange={(e) => handleChange(setLanguageCertificates, row.id, 'examDate', e.target.value)} /></div>
            </div>
            <button className="profile-trash-btn" onClick={() => handleDelete(setLanguageCertificates, row.id)}>🗑</button>
          </div>
        ))}
      </section>

      {/* ===== 교육/연수 ===== */}
      <section className="profile-section">
        <div className="profile-section-header">
          <h3 className="profile-section-title">교육 / 연수</h3>
          <button className="btn btn-default profile-add-btn" onClick={() => setTrainings((prev) => [...prev, newRow(['courseName', 'instituteName', 'startDate', 'endDate'])])}>+ 추가</button>
        </div>
        <p className="profile-section-desc">교육 / 연수 관련 정보를 입력하세요.</p>
        {trainings.map((row) => (
          <div key={row.id} className="profile-row">
            <div className="profile-grid-4">
              <div className="profile-field"><label>과정명</label><input className="input" placeholder="입력" value={row.courseName} onChange={(e) => handleChange(setTrainings, row.id, 'courseName', e.target.value)} /></div>
              <div className="profile-field"><label>기관</label><input className="input" placeholder="입력" value={row.instituteName} onChange={(e) => handleChange(setTrainings, row.id, 'instituteName', e.target.value)} /></div>
              <div className="profile-field"><label>시작일</label><input className="input" type="date" value={row.startDate} onChange={(e) => handleChange(setTrainings, row.id, 'startDate', e.target.value)} /></div>
              <div className="profile-field"><label>종료일</label><input className="input" type="date" value={row.endDate} onChange={(e) => handleChange(setTrainings, row.id, 'endDate', e.target.value)} /></div>
            </div>
            <button className="profile-trash-btn" onClick={() => handleDelete(setTrainings, row.id)}>🗑</button>
          </div>
        ))}
      </section>

      {/* ===== 기타활동 ===== */}
      <section className="profile-section">
        <div className="profile-section-header">
          <h3 className="profile-section-title">기타활동</h3>
          <button className="btn btn-default profile-add-btn" onClick={() => setOtherActivities((prev) => [...prev, newRow(['content', 'organizationName', 'startDate', 'endDate'])])}>+ 추가</button>
        </div>
        <p className="profile-section-desc">기타활동을 입력하세요.</p>
        {otherActivities.map((row) => (
          <div key={row.id} className="profile-row">
            <div className="profile-grid-4">
              <div className="profile-field"><label>활동 내용</label><input className="input" placeholder="입력" value={row.content} onChange={(e) => handleChange(setOtherActivities, row.id, 'content', e.target.value)} /></div>
              <div className="profile-field"><label>기관</label><input className="input" placeholder="입력" value={row.organizationName} onChange={(e) => handleChange(setOtherActivities, row.id, 'organizationName', e.target.value)} /></div>
              <div className="profile-field"><label>시작일</label><input className="input" type="date" value={row.startDate} onChange={(e) => handleChange(setOtherActivities, row.id, 'startDate', e.target.value)} /></div>
              <div className="profile-field"><label>종료일</label><input className="input" type="date" value={row.endDate} onChange={(e) => handleChange(setOtherActivities, row.id, 'endDate', e.target.value)} /></div>
            </div>
            <button className="profile-trash-btn" onClick={() => handleDelete(setOtherActivities, row.id)}>🗑</button>
          </div>
        ))}
      </section>

      {/* ===== 수상내역 ===== */}
      <section className="profile-section">
        <div className="profile-section-header">
          <h3 className="profile-section-title">수상내역</h3>
          <button className="btn btn-default profile-add-btn" onClick={() => setAwards((prev) => [...prev, newRow(['awardTitle', 'organizationName', 'startDate', 'endDate'])])}>+ 추가</button>
        </div>
        <p className="profile-section-desc">수상내역 관련 정보를 입력하세요.</p>
        {awards.map((row) => (
          <div key={row.id} className="profile-row">
            <div className="profile-grid-4">
              <div className="profile-field"><label>수상명</label><input className="input" placeholder="입력" value={row.awardTitle} onChange={(e) => handleChange(setAwards, row.id, 'awardTitle', e.target.value)} /></div>
              <div className="profile-field"><label>기관</label><input className="input" placeholder="입력" value={row.organizationName} onChange={(e) => handleChange(setAwards, row.id, 'organizationName', e.target.value)} /></div>
              <div className="profile-field"><label>시작일</label><input className="input" type="date" value={row.startDate} onChange={(e) => handleChange(setAwards, row.id, 'startDate', e.target.value)} /></div>
              <div className="profile-field"><label>종료일</label><input className="input" type="date" value={row.endDate} onChange={(e) => handleChange(setAwards, row.id, 'endDate', e.target.value)} /></div>
            </div>
            <button className="profile-trash-btn" onClick={() => handleDelete(setAwards, row.id)}>🗑</button>
          </div>
        ))}
      </section>

      {/* ===== 자격증 ===== */}
      <section className="profile-section">
        <div className="profile-section-header">
          <h3 className="profile-section-title">자격증</h3>
          <button className="btn btn-default profile-add-btn" onClick={() => setLicenses((prev) => [...prev, newRow(['licenseName', 'licenseNumber', 'grade', 'issuingOrganization'])])}>+ 추가</button>
        </div>
        <p className="profile-section-desc">자격증을 입력하세요.</p>
        {licenses.map((row) => (
          <div key={row.id} className="profile-row">
            <div className="profile-grid-4">
              <div className="profile-field"><label>자격증명</label><input className="input" placeholder="입력" value={row.licenseName} onChange={(e) => handleChange(setLicenses, row.id, 'licenseName', e.target.value)} /></div>
              <div className="profile-field"><label>자격증번호</label><input className="input" placeholder="입력" value={row.licenseNumber} onChange={(e) => handleChange(setLicenses, row.id, 'licenseNumber', e.target.value)} /></div>
              <div className="profile-field"><label>등급</label><input className="input" placeholder="입력" value={row.grade} onChange={(e) => handleChange(setLicenses, row.id, 'grade', e.target.value)} /></div>
              <div className="profile-field"><label>발행처</label><input className="input" placeholder="입력" value={row.issuingOrganization} onChange={(e) => handleChange(setLicenses, row.id, 'issuingOrganization', e.target.value)} /></div>
            </div>
            <button className="profile-trash-btn" onClick={() => handleDelete(setLicenses, row.id)}>🗑</button>
          </div>
        ))}
      </section>

      {/* ===== 병역 ===== */}
      <section className="profile-section">
        <h3 className="profile-section-title">병역</h3>
        <p className="profile-section-desc">병역 관련 정보를 입력하세요.</p>
        <div className="profile-grid-4">
          <div className="profile-field"><label>복무 시작일</label><input className="input" type="date" value={military.startDate} onChange={(e) => setMilitary({ ...military, startDate: e.target.value })} /></div>
          <div className="profile-field"><label>복무 종료일</label><input className="input" type="date" value={military.endDate} onChange={(e) => setMilitary({ ...military, endDate: e.target.value })} /></div>
          <div className="profile-field"><label>군별 / 계급 / 병과</label><input className="input" placeholder="입력" value={military.militaryType} onChange={(e) => setMilitary({ ...military, militaryType: e.target.value })} /></div>
          <div className="profile-field"><label>미필 사유</label><input className="input" placeholder="입력" value={military.exemptionReason} onChange={(e) => setMilitary({ ...military, exemptionReason: e.target.value })} /></div>
        </div>
      </section>

      {/* ===== 가족사항 ===== */}
      <section className="profile-section">
        <div className="profile-section-header">
          <h3 className="profile-section-title">가족사항</h3>
          <button className="btn btn-default profile-add-btn" onClick={() => setFamilyMembers((prev) => [...prev, newRow(['relation', 'name', 'birthYear', 'occupation'])])}>+ 추가</button>
        </div>
        <p className="profile-section-desc">가족사항을 입력하세요.</p>
        {familyMembers.map((row) => (
          <div key={row.id} className="profile-row">
            <div className="profile-grid-4">
              <div className="profile-field"><label>관계</label><input className="input" placeholder="입력" value={row.relation} onChange={(e) => handleChange(setFamilyMembers, row.id, 'relation', e.target.value)} /></div>
              <div className="profile-field"><label>성명</label><input className="input" placeholder="입력" value={row.name} onChange={(e) => handleChange(setFamilyMembers, row.id, 'name', e.target.value)} /></div>
              <div className="profile-field"><label>출생연도</label><input className="input" placeholder="예) 1990" value={row.birthYear} onChange={(e) => handleChange(setFamilyMembers, row.id, 'birthYear', e.target.value)} /></div>
              <div className="profile-field"><label>직업(근무처) / 직위</label><input className="input" placeholder="입력" value={row.occupation} onChange={(e) => handleChange(setFamilyMembers, row.id, 'occupation', e.target.value)} /></div>
            </div>
            <button className="profile-trash-btn" onClick={() => handleDelete(setFamilyMembers, row.id)}>🗑</button>
          </div>
        ))}
      </section>

      {/* ===== 저장 버튼 ===== */}
      <div className="step-nav">
        <button className="btn btn-dark" onClick={handleSave} disabled={saving}>
          {saving ? '저장 중...' : '저장'}
        </button>
      </div>

      </>}
    </div>
  );
}

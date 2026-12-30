import React, { useState } from 'react';
import './SummaryPage.css';

const UnassignedView = ({ title, list, total }) => {
  const [dept, setDept] = useState('all');
  const [lang, setLang] = useState('all');

  const options = (field) => [...new Set(list.map((s) => s[field]))].sort((a, b) => a.localeCompare(b, 'ko'));
  const depts = options('department');
  const langs = options('language');
  // 배정이 끝나 선택지가 사라진 경우에는 전체로 본다
  const activeDept = depts.includes(dept) ? dept : 'all';
  const activeLang = langs.includes(lang) ? lang : 'all';
  const visible = list.filter((s) =>
    (activeDept === 'all' || s.department === activeDept) && (activeLang === 'all' || s.language === activeLang));
  const hours = Math.round(visible.reduce((sum, s) => sum + s.hours, 0) * 10) / 10;

  return (
    <>
      <h1>📭 {title}</h1>
      <p className="wl-note">전체 {total}개 분반 중 <b>{list.length}개 분반</b>에 신청한 교수가 없습니다.</p>

      {list.length > 0 && (
        <>
          <div className="wl-tools">
            <label>학과{' '}
              <select value={activeDept} onChange={(e) => setDept(e.target.value)}>
                <option value="all">전체</option>
                {depts.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
            <label>강의 언어{' '}
              <select value={activeLang} onChange={(e) => setLang(e.target.value)}>
                <option value="all">전체</option>
                {langs.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </label>
            <span className="wl-note">{visible.length}개 분반 · {hours}시간</span>
          </div>
          <div className="wl-scroll">
            <table className="wl-unassigned">
              <thead>
                <tr><th>학년</th><th>과목명</th><th>분반</th><th>강의 언어</th><th>시수</th><th>학과</th></tr>
              </thead>
              <tbody>
                {visible.map((s) => (
                  <tr key={s.key}>
                    <td className="num">{s.grade}</td>
                    <td className="name">{s.courseName}</td>
                    <td className="num">{s.section}분반</td>
                    <td>{s.language}</td>
                    <td className="num">{s.hours}</td>
                    <td>{s.department}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {visible.length === 0 && <p className="wl-note" style={{ textAlign: 'center', padding: '30px' }}>조건에 맞는 미배정 강좌가 없습니다.</p>}
        </>
      )}
    </>
  );
};

export default UnassignedView;

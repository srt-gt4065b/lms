import React, { useState } from 'react';
import './SummaryPage.css';

const h = (n) => Math.round(n * 10) / 10; // 소수 시수 대비
const pct = (n) => `${n}%`;

const WorkloadView = ({ title, rows, stats, outside, onChangeResponsibility }) => {
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('shortage');

  const max = Math.max(1, ...rows.map((r) => Math.max(r.assigned, r.responsibility)));
  const visible = rows
    .filter((r) => filter === 'all' || (filter === 'met') === r.met)
    .sort((a, b) => (sort === 'shortage' && a.balance - b.balance) || a.name.localeCompare(b.name, 'ko'));

  const filters = [
    ['all', `전체 ${stats.total}`],
    ['met', `충족 ${stats.met}`],
    ['unmet', `미충족 ${stats.unmet}`],
  ];

  return (
    <>
      <h1>📊 {title}</h1>

      <div className="wl-tiles">
        <div className="wl-tile">
          <div className="label"><i className="wl-dot met" />충족 인원 비율</div>
          <div className="value">{pct(stats.metPct)}</div>
          <div className="note">{stats.total}명 중 {stats.met}명</div>
        </div>
        <div className="wl-tile">
          <div className="label"><i className="wl-dot unmet" />미충족 인원 비율</div>
          <div className="value">{pct(stats.unmetPct)}</div>
          <div className="note">{stats.unmet}명 (이 중 배정이 없는 교수 {stats.unassigned}명)</div>
        </div>
        <div className="wl-tile">
          <div className="label">총 배정시수</div>
          <div className="value">{h(stats.assigned)}</div>
          <div className="note">책임시수 합계 {h(stats.required)}시간</div>
        </div>
        <div className="wl-tile">
          <div className="label">부족시수 합계</div>
          <div className="value">{h(stats.shortage)}</div>
          <div className="note">미충족 교수들의 부족분</div>
        </div>
      </div>

      {stats.total > 0 && (
        <div className="wl-split" role="img" aria-label={`충족 ${stats.met}명 ${stats.metPct}%, 미충족 ${stats.unmet}명 ${stats.unmetPct}%`}>
          {stats.met > 0 && <div className="met" style={{ flex: `${stats.met} 0 0` }}>{stats.metPct >= 15 && `충족 ${pct(stats.metPct)}`}</div>}
          {stats.unmet > 0 && <div className="unmet" style={{ flex: `${stats.unmet} 0 0` }}>{stats.unmetPct >= 15 && `미충족 ${pct(stats.unmetPct)}`}</div>}
        </div>
      )}

      {stats.fallbackCourses > 0 && (
        <p className="wl-note">ℹ️ 시수가 입력되지 않은 {stats.fallbackCourses}개 과목은 학점을 시수로 계산했습니다.</p>
      )}
      {outside.length > 0 && (
        <p className="wl-note">ℹ️ 교수 명단에 없어 통계에서 제외된 신청자: {outside.map((o) => `${o.name} (${h(o.hours)}시간)`).join(', ')}</p>
      )}

      <div className="wl-tools">
        <div className="group">
          {filters.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>{label}</button>
          ))}
        </div>
        <label>정렬{' '}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="shortage">부족시수 많은 순</option>
            <option value="name">이름순</option>
          </select>
        </label>
        <div className="wl-legend">
          <span><i className="wl-dot met" />배정(충족)</span>
          <span><i className="wl-dot unmet" />배정(미충족)</span>
          <span><i className="tick" />책임시수</span>
        </div>
      </div>

      <table>
        <colgroup>
          <col style={{ width: '17%' }} /><col style={{ width: '80px' }} /><col style={{ width: '34%' }} /><col style={{ width: '140px' }} /><col />
        </colgroup>
        <thead>
          <tr><th>교수명</th><th>책임시수</th><th>배정시수 / 책임시수</th><th>과부족</th><th>과목</th></tr>
        </thead>
        <tbody>
          {visible.map((r) => {
            const commit = (e) => {
              const v = e.target.value.trim();
              if (v === '' || !(Number(v) >= 0)) { e.target.value = r.responsibility; return; }
              if (Number(v) !== r.responsibility) onChangeResponsibility(r.id, Number(v));
            };
            const text = `${r.name}: 배정 ${h(r.assigned)}시간 / 책임 ${h(r.responsibility)}시간`;
            return (
              <tr key={r.id}>
                <td className="name">{r.name}</td>
                <td>
                  <input type="number" min="0" aria-label={`${r.name} 책임시수`} key={r.responsibility} defaultValue={r.responsibility}
                    onBlur={commit} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
                </td>
                <td className="bar">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className="wl-bar" style={{ flex: 1 }} title={text} role="img" aria-label={text}>
                      <div className={`wl-fill ${r.met ? 'met' : 'unmet'}`} style={{ width: `${(r.assigned / max) * 100}%` }} />
                      <div className="wl-target" style={{ left: `${(r.responsibility / max) * 100}%` }} />
                    </div>
                    <span className="num" style={{ width: '58px' }}><b>{h(r.assigned)}</b> / {h(r.responsibility)}</span>
                  </div>
                </td>
                <td className="num">
                  {r.met ? `✅ 충족${r.balance > 0 ? ` (+${h(r.balance)})` : ''}` : `⚠️ ${h(-r.balance)}시간 부족`}
                </td>
                <td className="courses">{r.courses.join(', ') || '배정된 과목 없음'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {visible.length === 0 && <p className="wl-note" style={{ textAlign: 'center', padding: '30px' }}>해당하는 교수가 없습니다.</p>}
    </>
  );
};

export default WorkloadView;

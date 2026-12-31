import React, { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { summarize, unassignedSections } from './workload';
import WorkloadView from './WorkloadView';
import UnassignedView from './UnassignedView';
import { downloadAssignments } from './exportExcel';

const SummaryPage = ({ semesterId }) => {
  const [view, setView] = useState('unassigned');
  const [professors, setProfessors] = useState(null);
  const [courseData, setCourseData] = useState(null); // { semesterId, list }

  // 교수 명단 (모든 학기 공통)
  useEffect(() => onSnapshot(query(collection(db, "professors"), orderBy("name")), (snap) => {
    setProfessors(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  }), []);

  // 선택한 학기의 강의
  useEffect(() => onSnapshot(collection(db, "semesters", semesterId, "courses"), (snap) => {
    setCourseData({ semesterId, list: snap.docs.map((d) => ({ ...d.data(), id: d.id })) });
  }), [semesterId]);

  const ready = professors && courseData?.semesterId === semesterId;
  const summary = useMemo(() => (ready ? summarize(professors, courseData.list) : null), [ready, professors, courseData]);

  const unassigned = useMemo(() => (ready ? unassignedSections(courseData.list) : null), [ready, courseData]);

  const handleResponsibilityChange = async (profId, value) => {
    try {
      await updateDoc(doc(db, "professors", profId), { responsibility: value });
    } catch (e) {
      alert("책임시수 저장 실패: " + e.message);
    }
  };

  const handleDownload = async () => {
    try {
      await downloadAssignments(semesterId, unassigned.list, summary.rows);
    } catch (e) {
      alert("엑셀 다운로드 실패: 새로고침 후 다시 시도해주세요. (" + e.message + ")");
    }
  };

  return (
    <div className="wl">
      <div className="wl-tabs">
        <button type="button" aria-pressed={view === 'unassigned'} onClick={() => setView('unassigned')}>미배정 강좌{unassigned ? ` ${unassigned.list.length}` : ''}</button>
        <button type="button" aria-pressed={view === 'workload'} onClick={() => setView('workload')}>교수별 시수</button>
        <button type="button" className="wl-excel" disabled={!ready} onClick={handleDownload}>📥 엑셀 다운로드</button>
      </div>
      {!ready && <p className="wl-note">불러오는 중...</p>}
      {ready && view === 'unassigned' && <UnassignedView title={`${semesterId} 미배정 강좌`} {...unassigned} />}
      {ready && view === 'workload' && <WorkloadView title={`${semesterId} 교수별 시수 현황`} {...summary} onChangeResponsibility={handleResponsibilityChange} />}
    </div>
  );
};

export default SummaryPage;

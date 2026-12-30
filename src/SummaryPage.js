import React, { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';
import { summarize } from './workload';
import WorkloadView from './WorkloadView';

const SummaryPage = ({ onNavigate, semesterId }) => {
  const [professors, setProfessors] = useState(null);
  const [courseData, setCourseData] = useState(null); // { semesterId, list }

  // 교수 명단 (모든 학기 공통)
  useEffect(() => onSnapshot(query(collection(db, "professors"), orderBy("name")), (snap) => {
    setProfessors(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
  }), []);

  // 선택한 학기의 강의
  useEffect(() => onSnapshot(collection(db, "semesters", semesterId, "courses"), (snap) => {
    setCourseData({ semesterId, list: snap.docs.map((d) => d.data()) });
  }), [semesterId]);

  const ready = professors && courseData?.semesterId === semesterId;
  const summary = useMemo(() => (ready ? summarize(professors, courseData.list) : null), [ready, professors, courseData]);

  const handleResponsibilityChange = async (profId, value) => {
    try {
      await updateDoc(doc(db, "professors", profId), { responsibility: value });
    } catch (e) {
      alert("책임시수 저장 실패: " + e.message);
    }
  };

  return (
    <div className="wl">
      <button type="button" className="wl-back" onClick={() => onNavigate('list')}>⬅️ 메인으로 돌아가기</button>
      {summary
        ? <WorkloadView title={`${semesterId} 교수별 시수 현황`} {...summary} onChangeResponsibility={handleResponsibilityChange} />
        : <p className="wl-note">불러오는 중...</p>}
    </div>
  );
};

export default SummaryPage;

import React, { useState } from 'react';
import AdminPage from './AdminPage';
import SummaryPage from './SummaryPage';
import './SummaryPage.css';

const TABS = [['manage', '1. 관리자 화면'], ['status', '2. 강의배정현황']];

const AdminScreen = ({ onNavigate, semesterId }) => {
  const [tab, setTab] = useState('manage');
  return (
    <>
      <div className="admin-top">
        <button type="button" className="admin-back" onClick={() => onNavigate('list')}>⬅️ 메인으로 돌아가기</button>
        <div className="admin-tabs" role="tablist">
          {TABS.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>{label}</button>
          ))}
        </div>
      </div>
      {tab === 'manage' ? <AdminPage semesterId={semesterId} /> : <SummaryPage semesterId={semesterId} />}
    </>
  );
};

export default AdminScreen;

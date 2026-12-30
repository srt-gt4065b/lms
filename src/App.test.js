import { render, screen, fireEvent, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';

jest.mock('./firebase', () => ({ db: {} }));
jest.mock('firebase/firestore', () => {
  const docs = {
    courses: [
      { id: 'c1', data: () => ({ courseName: '관리경제', department: 'AI경영학과', targetGrade: '2-1', credits: '3', sectionInfo: { total: 3 }, languageMap: { 1: '한국어', 2: '영어', 3: '중국어' }, applicants: { 1: ['김형태'], 2: [], 3: [' '], 4: [] } }) },
      { id: 'c2', data: () => ({ courseName: '경영통계', department: '교양/공통', targetGrade: '1-1', credits: '2' }) }],
    professors: [{ id: 'p1', data: () => ({ name: '김형태', responsibility: 7 }) }],
  };
  return {
    collection: (_db, ...path) => path[path.length - 1],
    query: (c) => c, orderBy: () => {},
    onSnapshot: (c, cb) => { cb({ docs: docs[c] }); return () => {}; },
    doc: () => ({}), updateDoc: () => {}, addDoc: () => {}, deleteDoc: () => {}, arrayUnion: () => {}, arrayRemove: () => {},
  };
});

const enter = (password) => {
  window.prompt = jest.fn(() => password);
  window.alert = jest.fn();
  render(<App />);
  fireEvent.click(screen.getByText('⚙️'));
};

test('비밀번호를 한 번만 묻고 바로 관리자 화면 탭으로 들어간다', () => {
  enter('1230');
  expect(window.prompt).toHaveBeenCalledTimes(1);
  expect(screen.getAllByRole('tab').map((t) => t.textContent)).toEqual(['1. 관리자 화면', '2. 강의배정현황']);
  expect(screen.getByText('👥 교수진 관리')).toBeInTheDocument();
});

test('비밀번호가 틀리면 들어가지 않는다', () => {
  enter('x');
  expect(window.alert).toHaveBeenCalled();
  expect(screen.queryByRole('tab')).toBeNull();
});

test('강의배정현황 탭에 신청자가 없는 분반만 나오고 필터가 동작한다', () => {
  enter('1230');
  fireEvent.click(screen.getByText('2. 강의배정현황'));
  const rows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1)
    .map((r) => within(r).getAllByRole('cell').slice(1, 4).map((c) => c.textContent));
  expect(rows()).toEqual([['경영통계', '1분반', '영어'], ['관리경제', '2분반', '영어'], ['관리경제', '3분반', '중국어']]);
  fireEvent.change(screen.getByLabelText('강의 언어'), { target: { value: '영어' } });
  expect(rows()).toEqual([['경영통계', '1분반', '영어'], ['관리경제', '2분반', '영어']]);
  fireEvent.click(screen.getByText('교수별 시수'));
  expect(screen.getByLabelText('김형태 책임시수')).toBeInTheDocument();
});

import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import CourseList from './CourseList';

jest.mock('./firebase', () => ({ db: {} }));
jest.mock('firebase/firestore', () => {
  const docs = {
    courses: [{ id: 'c1', data: () => ({ courseName: 'Test', targetGrade: '1-1', sectionInfo: { total: 4 }, languageMap: { 1: '한국어', 2: '영어', 3: '중국어' } }) }],
    professors: [],
  };
  return {
    collection: (_db, ...path) => path[path.length - 1],
    query: (c) => c,
    onSnapshot: (c, cb) => { cb({ docs: docs[c] }); return () => {}; },
    doc: () => ({}), updateDoc: () => {}, arrayUnion: () => {}, arrayRemove: () => {},
  };
});

test.each([
  ['🇰🇷', ['한국어', '영어', '중국어', '미정']],
  ['🇺🇸', ['Korean', 'English', 'Chinese', 'TBD']],
  ['🇨🇳', ['韩语', '英语', '中文', '未定']],
])('%s 화면에서 분반 강의언어 배지가 번역된다', (flag, labels) => {
  render(<CourseList onNavigate={() => {}} semesterId="2026_spring" />);
  fireEvent.click(screen.getByText(flag));
  labels.forEach((l) => expect(screen.getByText(l)).toBeInTheDocument());
});

test('US 화면에서도 언어 필터(EN)가 그대로 동작한다', () => {
  render(<CourseList onNavigate={() => {}} semesterId="2026_spring" />);
  fireEvent.click(screen.getByText('🇺🇸'));
  fireEvent.click(screen.getByText('EN'));
  expect(screen.getByText('English')).toBeInTheDocument();
  expect(screen.queryByText('Korean')).toBeNull();
});

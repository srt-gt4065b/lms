import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import CourseList from './CourseList';

jest.mock('./firebase', () => ({ db: {} }));
jest.mock('firebase/firestore', () => {
  const docs = {
    courses: [
      { id: 'c2', data: () => ({ courseName: '경영통계 (Business Statistics)', department: 'AI경영학과' }) },
      { id: 'c3', data: () => ({ courseName: '중급 회계 ', department: '융합경영학부 경영학전공' }) },
      { id: 'c4', data: () => ({ courseName: '표에없는과목', department: 'Global Convergence Management' }) },
      { id: 'c1', data: () => ({ courseName: 'Test', targetGrade: '1-1', sectionInfo: { total: 4 }, languageMap: { 1: '한국어', 2: '영어', 3: '중국어' } }) }],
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
  ['🇰🇷', ['한국어', '영어', '중국어']],
  ['🇺🇸', ['Korean', 'English', 'Chinese']],
  ['🇨🇳', ['韩语', '英语', '中文']],
])('%s 화면에서 분반 강의언어 배지가 번역된다', (flag, labels) => {
  render(<CourseList onNavigate={() => {}} semesterId="2026_spring" />);
  fireEvent.click(screen.getByText(flag));
  labels.forEach((l) => expect(screen.getAllByText(l).length).toBeGreaterThan(0));
});

test('US 화면에서도 언어 필터(EN)가 그대로 동작한다', () => {
  render(<CourseList onNavigate={() => {}} semesterId="2026_spring" />);
  fireEvent.click(screen.getByText('🇺🇸'));
  fireEvent.click(screen.getByText('EN'));
  expect(screen.getAllByText('English').length).toBeGreaterThan(0);
  expect(screen.queryByText('Korean')).toBeNull();
});

test('언어가 저장되지 않은 분반은 관리자 화면과 같이 영어로 표시되고 영어 필터에도 나온다', () => {
  render(<CourseList onNavigate={() => {}} semesterId="2026_spring" />);
  expect(screen.queryByText('미정')).toBeNull();
  fireEvent.click(screen.getByText('EN'));
  // 언어 정보가 없는 3과목 + Test의 2·4분반
  expect(screen.getAllByText('영어')).toHaveLength(5);
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4);
});

test('US 화면에서 과목명·학과명이 영문으로, 한글명은 작게 함께 표시된다', () => {
  render(<CourseList onNavigate={() => {}} semesterId="2026_spring" />);
  fireEvent.click(screen.getByText('🇺🇸'));
  const heads = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
  expect(heads).toEqual(expect.arrayContaining(['Business Statistics', 'Intermediate Accounting', '표에없는과목', 'Test']));
  expect(screen.getByText('경영통계')).toBeInTheDocument();
  expect(screen.getByText('중급 회계')).toBeInTheDocument();
  expect(screen.getAllByText('표에없는과목')).toHaveLength(1);
  // 학과: 드롭다운 + 카드 배지
  expect(screen.getAllByText('AI Business Management')).toHaveLength(2);
  // 학과 필터는 DB 값으로 계속 동작
  fireEvent.change(screen.getByDisplayValue('All'), { target: { value: 'AI경영학과' } });
  expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1);
});

test('KR 화면의 과목명·학과명은 그대로다', () => {
  render(<CourseList onNavigate={() => {}} semesterId="2026_spring" />);
  expect(screen.getByText('경영통계 (Business Statistics)')).toBeInTheDocument();
  expect(screen.getAllByText('AI경영학과')).toHaveLength(2);
  expect(screen.queryByText('Business Statistics')).toBeNull();
});

test('과목 카드 배경색이 학년에 따라 적용된다', () => {
  render(<CourseList onNavigate={() => {}} semesterId="2026_spring" />);
  const card = (name) => screen.getByText(name).closest('[data-testid="course-card"]');
  expect(card('Test')).toHaveStyle({ backgroundColor: '#2e7d32' });
  expect(card('표에없는과목')).toHaveStyle({ backgroundColor: '#546e7a' });
});

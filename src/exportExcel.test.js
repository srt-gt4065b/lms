import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import * as XLSX from 'xlsx';
import { onSnapshot } from 'firebase/firestore';
import SummaryPage from './SummaryPage';

jest.mock('./firebase', () => ({ db: {} }));
jest.mock('firebase/firestore', () => ({
  collection: (_db, ...path) => path.join('/'), query: (c) => c, orderBy: jest.fn(), doc: jest.fn(), updateDoc: jest.fn(), onSnapshot: jest.fn(),
}));
jest.mock('xlsx', () => ({ ...jest.requireActual('xlsx'), writeFile: jest.fn() }));

test('버튼 하나로 미배정 강좌와 교수별 시수를 두 시트로 저장한다', async () => {
  const data = {
    professors: [{ id: 'a', name: '김형태', responsibility: 7 }, { id: 'b', name: 'Peng Peng', responsibility: 9 }],
    'semesters/2027_spring/courses': [
      { id: 'x', courseName: '경영통계', department: 'AI경영학과', targetGrade: '2-1', hours: '3.5', sectionInfo: { total: 2 }, languageMap: { 2: '한국어' }, applicants: { 1: ['김형태'] } },
      { id: 'y', courseName: '회계', targetGrade: '1-1', credits: '4', applicants: { 1: ['김형태'] } },
    ],
  };
  onSnapshot.mockImplementation((path, cb) => {
    cb({ docs: data[path].map(({ id, ...d }) => ({ id, data: () => d })) });
    return () => {};
  });
  render(<SummaryPage semesterId="2027_spring" />);
  fireEvent.click(screen.getByText(/엑셀 다운로드/));
  await waitFor(() => expect(XLSX.writeFile).toHaveBeenCalledTimes(1));

  const [book, name] = XLSX.writeFile.mock.calls[0];
  expect(name).toBe('2027_spring_강의배정현황.xlsx');
  // 실제 xlsx 형식으로 쓰고 다시 읽어 확인
  const saved = XLSX.read(XLSX.write(book, { type: 'buffer', bookType: 'xlsx' }), { type: 'buffer' });
  expect(saved.SheetNames).toEqual(['미배정 강좌', '교수별 시수']);
  const table = (n) => XLSX.utils.sheet_to_json(saved.Sheets[n], { header: 1 });
  expect(table('미배정 강좌')).toEqual([
    ['학년', '과목명', '분반', '강의 언어', '시수', '학과'],
    ['2-1', '경영통계', 2, '한국어', 3.5, 'AI경영학과'],
  ]);
  expect(table('교수별 시수').map((r) => r.slice(0, 5))).toEqual([
    ['교수명', '책임시수', '배정시수', '과부족', '충족 여부'],
    ['Peng Peng', 9, 0, -9, '미충족'],
    ['김형태', 7, 7.5, 0.5, '충족'],
  ]);
  expect(table('교수별 시수')[2][5]).toBe('경영통계, 회계');
});

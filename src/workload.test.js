import { render, screen, fireEvent } from '@testing-library/react';
import { summarize } from './workload';
import WorkloadView from './WorkloadView';

const profs = [
  { id: 'a', name: '김형태', responsibility: 10 },
  { id: 'b', name: '박형근 ', responsibility: 3 },
  { id: 'c', name: 'Peng Peng' },
];
const courses = [
  { courseName: 'A', hours: '3', credits: '2', sectionInfo: { total: 2 }, applicants: { 1: ['김형태'], 2: ['김형태'], 3: ['김형태'] } },
  { courseName: 'B', credits: '3', applicants: { 1: ['박형근', '박형근 ', 'Jiali Li'] } },
];

test('시수가 없으면 학점으로, 이름 공백은 무시하고 계산한다', () => {
  const { rows, stats, outside } = summarize(profs, courses);
  expect(rows.map((r) => [r.name, r.assigned, r.responsibility, r.met])).toEqual([
    ['김형태', 6, 10, false], ['박형근', 3, 3, true], ['Peng Peng', 0, 9, false],
  ]);
  expect(rows[0].courses).toEqual(['A ×2']);
  expect(stats).toMatchObject({ total: 3, met: 1, unmet: 2, metPct: 33.3, unmetPct: 66.7, unassigned: 1, shortage: 13, fallbackCourses: 1 });
  expect(outside).toEqual([{ name: 'Jiali Li', hours: 3 }]);
});

test('교수가 없어도 오류가 나지 않는다', () => {
  expect(summarize([], []).stats).toMatchObject({ total: 0, metPct: 0, unmetPct: 0 });
});

test('필터와 책임시수 저장이 동작한다', () => {
  const save = jest.fn();
  render(<WorkloadView title="t" {...summarize(profs, courses)} onChangeResponsibility={save} />);
  const input = screen.getByLabelText('김형태 책임시수');
  fireEvent.change(input, { target: { value: '' } }); fireEvent.blur(input);
  expect(save).not.toHaveBeenCalled();
  expect(input.value).toBe('10');
  fireEvent.change(input, { target: { value: '12' } }); fireEvent.blur(input);
  expect(save).toHaveBeenCalledTimes(1);
  expect(save).toHaveBeenCalledWith('a', 12);
  fireEvent.click(screen.getByText('충족 1'));
  expect(screen.queryByText('김형태')).toBeNull();
  expect(screen.getByText('박형근')).toBeTruthy();
});

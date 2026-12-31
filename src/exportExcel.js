// 강의배정현황(미배정 강좌, 교수별 시수)을 엑셀 파일로 저장
const h = (n) => Math.round(n * 10) / 10;

export const unassignedTable = (list) => [
  ['학년', '과목명', '분반', '강의 언어', '시수', '학과'],
  ...list.map((s) => [s.grade, s.courseName, s.section, s.language, h(s.hours), s.department]),
];

// 화면 기본 정렬과 같이 부족시수가 많은 순
export const workloadTable = (rows) => [
  ['교수명', '책임시수', '배정시수', '과부족', '충족 여부', '과목'],
  ...[...rows]
    .sort((a, b) => a.balance - b.balance || a.name.localeCompare(b.name, 'ko'))
    .map((r) => [r.name, h(r.responsibility), h(r.assigned), h(r.balance), r.met ? '충족' : '미충족', r.courses.join(', ')]),
];

const addSheet = (XLSX, book, name, table, widths) => {
  const sheet = XLSX.utils.aoa_to_sheet(table);
  sheet['!cols'] = widths.map((wch) => ({ wch }));
  sheet['!autofilter'] = { ref: sheet['!ref'] };
  XLSX.utils.book_append_sheet(book, sheet, name);
};

export const downloadAssignments = async (semesterId, unassigned, rows) => {
  const XLSX = await import('xlsx'); // 버튼을 누를 때만 불러온다
  const book = XLSX.utils.book_new();
  addSheet(XLSX, book, '미배정 강좌', unassignedTable(unassigned), [8, 42, 8, 12, 8, 30]);
  addSheet(XLSX, book, '교수별 시수', workloadTable(rows), [32, 10, 10, 10, 11, 80]);
  XLSX.writeFile(book, `${semesterId}_강의배정현황.xlsx`);
};

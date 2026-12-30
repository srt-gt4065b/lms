// 교수별 책임시수/배정시수 계산 (화면과 분리된 순수 함수)
export const DEFAULT_HOURS = 9;
export const DEFAULT_LANGUAGE = '영어';

// 분반 강의언어. 저장된 값이 없으면 모든 화면에서 같은 기본값을 사용합니다.
export const sectionLanguage = (course, sec) => course.languageMap?.[sec] || DEFAULT_LANGUAGE;

const cleanName = (name) => String(name ?? '').trim();

const toNumber = (v) => {
  if (v === undefined || v === null || String(v).trim() === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

// 시수가 저장되지 않은 과목은 학점을 시수로 사용합니다.
export const courseHours = (course) => toNumber(course.hours) ?? toNumber(course.credits) ?? 0;

export const summarize = (professors, courses) => {
  const known = new Set(professors.map((p) => cleanName(p.name)));
  const outside = new Map(); // 교수 명단에 없는 신청자
  const byProf = new Map(); // 이름 -> [{ courseName, hours }]

  courses.forEach((course) => {
    const hours = courseHours(course);
    // 줄어든 분반의 신청 기록은 신청 화면에 보이지 않으므로 제외
    const total = course.sectionInfo?.total || 1;
    Object.entries(course.applicants || {}).forEach(([sec, list]) => {
      if (Number(sec) > total) return;
      // 이름 앞뒤 공백 차이는 같은 사람으로 보고, 한 분반에서 한 번만 계산
      new Set((list || []).map(cleanName).filter(Boolean)).forEach((name) => {
        const target = known.has(name) ? byProf : outside;
        if (!target.has(name)) target.set(name, []);
        target.get(name).push({ courseName: course.courseName, hours });
      });
    });
  });

  const rows = professors.map((p) => {
    const items = byProf.get(cleanName(p.name)) || [];
    const responsibility = toNumber(p.responsibility) ?? DEFAULT_HOURS;
    const assigned = items.reduce((sum, i) => sum + i.hours, 0);
    const counts = new Map();
    items.forEach((i) => counts.set(i.courseName, (counts.get(i.courseName) || 0) + 1));
    return {
      id: p.id,
      name: cleanName(p.name),
      responsibility,
      assigned,
      balance: assigned - responsibility,
      met: assigned >= responsibility,
      courses: [...counts].map(([n, c]) => (c > 1 ? `${n} ×${c}` : n)),
    };
  });

  const met = rows.filter((r) => r.met).length;
  const total = rows.length;
  const metPct = total ? Math.round((met / total) * 1000) / 10 : 0;
  return {
    rows,
    stats: {
      total,
      met,
      unmet: total - met,
      metPct,
      unmetPct: total ? Math.round((100 - metPct) * 10) / 10 : 0,
      unassigned: rows.filter((r) => !r.met && r.assigned === 0).length,
      required: rows.reduce((s, r) => s + r.responsibility, 0),
      shortage: rows.reduce((s, r) => s + Math.max(0, -r.balance), 0),
      assigned: rows.reduce((s, r) => s + r.assigned, 0),
      fallbackCourses: courses.filter((c) => toNumber(c.hours) === null).length,
    },
    outside: [...outside].map(([name, items]) => ({ name, hours: items.reduce((s, i) => s + i.hours, 0) })),
  };
};

// 신청(배정)된 교수가 한 명도 없는 분반 목록. 학년 -> 과목명 -> 분반 순
export const unassignedSections = (courses) => {
  const sections = [];
  courses.forEach((course) => {
    const total = course.sectionInfo?.total || 1;
    for (let sec = 1; sec <= total; sec += 1) {
      const assigned = (course.applicants?.[sec] || []).some((name) => cleanName(name));
      sections.push({
        key: `${course.id}-${sec}`,
        section: sec,
        courseName: cleanName(course.courseName),
        department: course.department || '기타',
        grade: course.targetGrade || '-',
        language: sectionLanguage(course, sec),
        hours: courseHours(course),
        assigned,
      });
    }
  });
  const list = sections.filter((s) => !s.assigned).sort((a, b) =>
    a.grade.localeCompare(b.grade) || a.courseName.localeCompare(b.courseName, 'ko')
    || a.key.localeCompare(b.key, undefined, { numeric: true }));
  return { list, total: sections.length };
};

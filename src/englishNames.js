// US(영어) 화면에 표시할 영문명 표입니다.
// 새 과목/학과가 생기면 아래에 "한글명": "영문명" 한 줄을 추가하세요. (없으면 DB에 입력된 이름이 그대로 표시됩니다)
const COURSES = {
  "경영통계": "Business Statistics",
  "경영학원론": "Principles of Management",
  "경영학원론이해": "Understanding Principles of Management",
  "디지털경영정보기술기초": "Fundamentals of Digital Business Information Technology",
  "자아발견과비전탐색1": "Self-Discovery and Vision Exploration 1",
  "국제경영학": "International Business",
  "비즈니스영어1": "Business English 1",
  "중급회계": "Intermediate Accounting",
  "마케팅조사론": "Marketing Research",
  "인적자원관리론": "Human Resource Management",
  "캡스톤디자인프로젝트1": "Capstone Design Project 1",
  "부동산공시법": "Real Estate Registration Law",
  "부동산세법": "Real Estate Tax Law",
  "서비스운영관리": "Service Operations Management",
  "의사소통과협상론": "Communication and Negotiation",
  "SNS창업마케팅실무": "Social Media Startup Marketing Practice",
};

const DEPARTMENTS = {
  "AI경영학과": "AI Business Management",
  "교양/공통": "General Education / Common",
  "융합경영학부 회계세무전공": "Convergence Management – Accounting & Taxation",
  "융합경영학부 경영학전공": "Convergence Management – Business Administration",
};

// 띄어쓰기 차이는 무시하고 찾습니다.
const key = (s) => String(s || "").replace(/\s+/g, "");
const index = (table) => new Map(Object.entries(table).map(([ko, en]) => [key(ko), en]));
const courseIndex = index(COURSES);
const deptIndex = index(DEPARTMENTS);

// "경영통계 (Business Statistics)"처럼 뒤에 붙은 영문 괄호는 떼고 한글명만 남깁니다.
const koreanPart = (name) => String(name || "").replace(/\s*\([\x20-\x7E]*\)\s*$/, "");

// { en, ko } 를 돌려주고, 표에 없으면 null
export const findCourseEn = (name) => {
  const ko = koreanPart(name);
  const en = courseIndex.get(key(ko));
  return en ? { en, ko } : null;
};

export const deptEn = (name) => deptIndex.get(key(name)) || name;

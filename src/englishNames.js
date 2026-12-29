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
  // 2026년 2학기
  "경제학원론": "Principles of Economics",
  "마케팅원론": "Principles of Marketing",
  "자아발견과비전탐색2": "Self-Discovery and Vision Exploration 2",
  "회계원리": "Principles of Accounting",
  "비즈니스모델과경영의사결정론": "Business Models and Managerial Decision Making",
  "비즈니스영어2": "Business English 2",
  "재무제표분석실무": "Financial Statement Analysis Practice",
  "AI빅데이터통계": "AI and Big Data Statistics",
  "기업경영분석": "Business Analysis",
  "조직행동과리더십": "Organizational Behavior and Leadership",
  "캡스톤디자인프로젝트2": "Capstone Design Project 2",
  "AI마케팅": "AI Marketing",
  "금융과부동산투자": "Finance and Real Estate Investment",
  "벤처중소기업창업론": "Venture and SME Entrepreneurship",
  "소비자행동과마케팅전략": "Consumer Behavior and Marketing Strategy",
  "소비자행동과메케팅전략": "Consumer Behavior and Marketing Strategy", // DB 오타 표기도 인식
  // 2027년 1학기
  "AI경영입문": "Introduction to AI Business Management",
  "AI디지털리터러시": "AI and Digital Literacy",
  "관리경제": "Managerial Economics",
  "글로벌경영": "Global Business Management",
  "디지털경영전략": "Digital Business Strategy",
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

export function getCurrentSemesterCode(now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  if (month >= 8) {
    return `${year - 1911}1`;
  }
  if (month === 1) {
    return `${year - 1912}1`;
  }
  return `${year - 1912}2`;
}

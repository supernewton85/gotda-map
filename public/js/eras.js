// 시대 정의. 브라우저(app.js)와 Worker(src/worker.js)가 같은 파일을 쓴다.

export const ERAS = ['신석기', '청동기', '백제', '고구려', '신라', '가야', '고려', '조선', '한말·일제', '대한민국', '미정'];

export const ERA_COLOR = {
  '신석기': '#8a8272', '청동기': '#9a6b32', '백제': '#3e6b5c', '고구려': '#2b3a67', '신라': '#c49a2c', '가야': '#8c6a3f',
  '고려': '#6b4283', '조선': '#b5533c', '한말·일제': '#3d3d3d', '대한민국': '#245a8a', '미정': '#c9bd9f',
};

export const ERA_GLYPH = {
  '신석기': '新', '청동기': '靑', '백제': '百', '고구려': '高', '신라': '新', '가야': '伽',
  '고려': '高', '조선': '朝', '한말·일제': '韓', '대한민국': '大', '미정': '未',
};

// 필터 칩 한 개가 여러 시대를 묶는다.
export const ERA_GROUPS = {
  '선사': ['신석기', '청동기'],
  '삼국': ['백제', '고구려', '신라', '가야'],
  '고려': ['고려'],
  '조선': ['조선'],
  '한말·일제': ['한말·일제'],
  '현대': ['대한민국'],
  '미정': ['미정'],
};

export function eraColor(era) {
  return ERA_COLOR[era] || ERA_COLOR['미정'];
}

export function groupOf(era) {
  for (const [group, eras] of Object.entries(ERA_GROUPS)) {
    if (eras.includes(era)) return group;
  }
  return '미정';
}

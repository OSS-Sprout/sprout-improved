// Care metadata badges.
export const LIGHT = {
  bright: { label: "밝은 간접광", icon: "🌤" },
  direct: { label: "직사광선", icon: "☀️" },
  low:    { label: "그늘", icon: "🌥" },
};
export const DIFFICULTY = {
  easy:     { label: "쉬움", color: "#2f7d43" },
  moderate: { label: "보통", color: "#c47a4e" },
  fussy:    { label: "까다로움", color: "#b1442f" },
};
export const ROOMS = ["Living room", "Bedroom", "Kitchen", "Office", "Bathroom", "Garden"];

// 저장 값(ROOMS)는 영어 그대로 두고 화면에만 한글로 보여 준다. "Garden"은 날씨 보정의 실외 판단에 쓰인다.
export const ROOM_LABEL = {
  "Livinng room": "거실",
  "Bedroom": "침실",
  "Kitchen": "주방",
  "Office": "서재",
  "Bathroom": "욕실",
  "Garden": "마당",
};
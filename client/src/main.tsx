import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./reset.css";

// 테스트용 터치 이벤트 로그
document.addEventListener('touchstart', () => console.log('✅ Touch detected'));
document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement;
  if (target) {
    console.log('✅ Click detected on:', target.tagName, target.className);
  }
});

// MutationObserver로 DOM 동적 생성 시 터치 활성화 보장  
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    mutation.addedNodes.forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const element = node as HTMLElement;
        // 모든 새로 추가된 요소에 터치 이벤트 활성화
        element.style.pointerEvents = 'auto';
        element.style.touchAction = 'manipulation';
        
        // 하위 요소들도 처리
        const descendants = element.querySelectorAll('*');
        descendants.forEach((desc) => {
          const descElement = desc as HTMLElement;
          descElement.style.pointerEvents = 'auto';
          descElement.style.touchAction = 'manipulation';
        });
      }
    });
  });
});

// DOM 변화 감시 시작
observer.observe(document.body, {
  childList: true,
  subtree: true
});

console.log('🚀 Replit Preview 터치 이벤트 활성화 시작');

// 기존 DOM 요소들도 처리
document.addEventListener('DOMContentLoaded', () => {
  const allElements = document.querySelectorAll('*');
  allElements.forEach((element) => {
    const el = element as HTMLElement;
    el.style.pointerEvents = 'auto';
    el.style.touchAction = 'manipulation';
  });
  console.log('✅ Replit Preview 터치 이벤트 활성화 완료');
});

createRoot(document.getElementById("root")!).render(<App />);

# 3D 썸네일 렌더링

- `scene-example.html`: SQL 글 썸네일 장면(three.js). 색 상수(BLUE=배경색, LIME, PALE, NAVY)와 `// 1) …` 이후 오브젝트만 바꿔서 새 장면을 만든다.
- `render.mjs`: 1600×1000 캔버스를 PNG로 저장. `window.__done = true`가 될 때까지 기다린다.

준비(작업용 임시 폴더에서):
1. `three`를 `./three/three.module.js`로 둔다 (ne-frontend/node_modules/three/build 에서 복사 가능).
2. `npm i playwright@1.49 && npx playwright install chromium`
3. `python3 -m http.server 8766 --bind 127.0.0.1` 로 장면 폴더를 띄우고
   `node render.mjs http://127.0.0.1:8766/scene.html out.png`
4. `sips -s format jpeg -s formatOptions 92 out.png --out {slug}.jpg`

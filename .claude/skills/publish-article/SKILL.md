---
name: publish-article
description: 옵시디언에 쓴 아티클(md)을 JJI 사이트(jji.kr, space.jji.kr, career.jji.kr)에 올린다. 본문 MDX 변환, 사이트별 목록 등록, 3D 썸네일 제작, 화면 확인, 커밋까지. "이 글 올려줘", "아티클 게시", "블로그에 추가" 같은 요청에 사용.
---

# 아티클 게시 (jji · space · career)

사이트 폴더는 모두 `~/Desktop/코딩/` 아래에 있다.

## 올릴 사이트 정하기

- **jji는 항상 포함한다.** jji.kr은 모든 글을 모으는 곳이라, 사용자가 말하지 않아도, frontmatter `sites:`에 없어도 넣는다.
- space·career는 사용자가 말한 곳에만 넣는다. 요청에도 없고 `sites:`에도 없으면 jji에만 넣고, 다른 사이트에도 넣을지 한 번 묻는다.
- ne(창작)·mo에는 아티클을 올리지 않는다.
- 시작할 때 "jji + (말한 사이트)에 올릴게요"라고 대상 사이트를 먼저 알린다.

## 0. 원문 확인

옵시디언 원문은 iCloud 옵시디언 보관함의 `프로젝트/블로그/아티클/` 아래에 있다. 경로가 주어지지 않으면 사용자에게 묻는다.

frontmatter 예:
```yaml
title: PM에게 SQL이 필요한 순간
date: 2026-12-11
category: Data
tags: [SQL, 데이터, SQLD, 지표, PM]
sites: [space, career]        # jji 외에 올릴 사이트 (jji는 항상 포함)
space_section: log            # space에서 들어갈 섹션
color: 초록색                  # 제목 영역·썸네일 배경색 (말로 써도 됨 → hex로 정한다)
summary: 목록에 보일 한두 문장
status: published             # draft면 올리지 않는다
```
- `status: draft`면 멈추고 알린다.
- slug는 영어 kebab-case로 정해서 사용자에게 알린다 (예: `sql-for-pm`).
- 개인 노트에서 가져온 민감한 내용(점수, 회사 내부 정보 등)이 본문에 있으면 올리기 전에 묻는다.

## 1. 본문 MDX 만들기 (세 사이트 공통 파일 하나)

- frontmatter는 `title`만 남긴다.
- 옵시디언 `#` 제목 → `##`, `##` → `###` (상세 화면의 큰 제목은 커버가 담당, 목차는 `##` 기준).
- MDX에서 깨지는 것 확인: 본문 속 `{ } < >`는 코드블록 밖이면 이스케이프하거나 코드로 감싼다. `[[위키링크]]`, `![[임베드]]`, 옵시디언 콜아웃은 일반 텍스트/인용으로 바꾼다.
- 목록 바로 앞뒤에 빈 줄이 없으면 붙어서 렌더되므로 빈 줄을 넣는다.

## 2. 사이트별 위치와 등록 형식

| | jji | space | career |
|---|---|---|---|
| 본문 | `JJI-frontend/content/blog/{slug}.mdx` | `space-frontend/content/log/{slug}.mdx` | `career-frontend/content/blog/{slug}.mdx` |
| 썸네일 | `JJI-frontend/public/blog/{slug}.jpg` | `space-frontend/public/log/{slug}.jpg` | `career-frontend/public/images/articles/{slug}.jpg` |
| 목록 등록 | `src/data/blog.ts` 의 `POSTS` 맨 위 | `src/lib/data/log.ts` 의 `LOG_POSTS` 맨 끝 | `src/app/blog/data/articles-content.ts` 의 `articles` 맨 위 |
| id | slug 그대로 | 마지막 id + 1 (문자열) | 마지막 id + 1 (문자열) |
| 날짜 | `2026-12-11` | `2026.12.11` | `2026-12-11` |
| 태그 | `["#SQL", ...]` | `['#SQL', ...]` | `['SQL', ...]` (# 없음) |
| 썸네일 필드 | `thumbnail: "/blog/{slug}.jpg"` | `thumb: '/log/{slug}.jpg'` | `thumbnail: '/images/articles/{slug}.jpg'` |
| 요약 필드 | `excerpt` | `excerpt` | `excerpt` + `readTime: 'N분'` + `featured: true` |
| 따옴표 | 큰따옴표 | 작은따옴표 | 작은따옴표 |

공통 필드: `title`, `category`, `color: '#RRGGBB'`, `textColor: '#FFFFFF'`(어두운 배경일 때 흰 글자).
썸네일이 없으면 목록 카드는 `color`(상세 커버 색)로 채워진다 — 썸네일을 못 만들 때도 `color`는 꼭 넣는다.

### 카테고리 대응
- jji: 자유 문자열 (탭 자동 생성). 원문 category 그대로.
- career: `Article.category` 유니언 타입과 `ArticlesListClient.tsx`의 `CATS`에 없으면 둘 다 추가.
- space: `LogCategory` = Product | Design | Tech | Study | Essay 중에서 고른다. 예: PM → Product, Data/SQL 공부 → Study.

### readTime (career)
코드블록 제외 글자 수 ÷ 약 500자 = 분, 반올림. 코드가 많으면 +1분.

## 3. 3D 썸네일

`thumb/README.md`와 `thumb/scene-example.html` 참고.
- 1600×1000 JPEG, 배경 = 글의 `color` 단색.
- 글 주제를 나타내는 3D 오브젝트 2~4개 + 작은 조각들. 흰색 주 오브젝트 + 라임(#C8F03C 계열) 포인트 + 배경색의 밝은/어두운 톤.
- 글자 넣지 않는다.
- **오브젝트는 가운데 약 1000×850 안에** 둔다. 사이트마다 1:1, 16:10, 300×160으로 잘려 보이기 때문.
- 렌더 결과 이미지를 직접 보고 겹침·잘림을 확인한 뒤 확정한다.

## 4. 확인

1. 세 사이트 `npx tsc --noEmit -p .` 통과.
2. 개발 서버가 떠 있으면(포트는 `lsof`로 확인, jji-dev가 재시작하며 바뀜) 목록과 상세를 스크린샷으로 확인: 썸네일, 커버 색·글자색, 목차, 카테고리 탭.
3. career는 배포 전에 `npx next build`로 빌드 확인.

## 5. 커밋 / 배포

- 사이트마다 커밋한다. 메시지 예: `아티클 추가: {제목}`.
- push = 배포(Vercel)이므로 **사이트마다 push 여부를 사용자에게 묻는다.**
- `@jji/ui`를 바꿨다면 jji-ui를 먼저 태그·push하고 각 사이트에서 `npm run ui:update` 후 lockfile도 함께 커밋한다.

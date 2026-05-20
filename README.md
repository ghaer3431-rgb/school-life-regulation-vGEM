# 학교생활규정 개정 지원 웹앱 - Vercel용 Next.js 버전

Python 없이 실행하는 Next.js 웹앱입니다.

## 기능
- 학교생활규정 텍스트 붙여넣기
- 15개 점검 항목 O/X/검토 필요 자동 분석
- 문제 문구, 개정 사유, 개정안 표시
- 엑셀 다운로드
- 브라우저에서만 분석하므로 서버에 규정 원문 저장 안 함

## 로컬 실행
```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 접속

## Vercel 배포
1. GitHub에 이 폴더 업로드
2. Vercel에서 New Project
3. 해당 GitHub 저장소 선택
4. Framework Preset: Next.js
5. Deploy 클릭

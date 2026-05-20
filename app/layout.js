export const metadata = {
  title: '학교생활규정 개정 지원 웹앱',
  description: '학교생활규정 제·개정 컨설팅 Draft 생성기'
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}

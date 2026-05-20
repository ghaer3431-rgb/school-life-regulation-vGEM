'use client';

import { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { analyzeRegulation } from '../lib/analyzeRegulation';
import './globals.css';

const sample = `제00조(생활지도) 학교의 장과 교원은 학생의 학교생활을 지도할 수 있다.
제00조(휴대전화) 학생은 수업 중 휴대전화를 사용해서는 안 된다.
제00조(징계) 징계의 종류는 학교내의 봉사, 사회봉사, 특별교육이수, 출석정지로 한다.`;

function statusClass(status) {
  if (status === 'O') return 'status ok';
  if (status === 'X') return 'status no';
  return 'status review';
}

export default function Home() {
  const [schoolName, setSchoolName] = useState('');
  const [schoolLevel, setSchoolLevel] = useState('middle');
  const [text, setText] = useState('');
  const [items, setItems] = useState([]);

  const summary = useMemo(() => {
    const ok = items.filter((i) => i.status === 'O').length;
    const no = items.filter((i) => i.status === 'X').length;
    const review = items.filter((i) => i.status === '검토 필요').length;
    return { total: items.length, ok, no, review };
  }, [items]);

  function runAnalysis() {
    const results = analyzeRegulation(text, schoolLevel);
    setItems(results);
  }

  function downloadExcel() {
    const rows = items.map((item) => ({
      학교명: schoolName || '미입력',
      연번: item.id,
      컨설팅항목: item.title,
      결과: item.status,
      현행_문제문구: item.current,
      개정사유: item.reason,
      개정안: item.revised,
      근거: item.basis
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, '분석결과');
    XLSX.writeFile(wb, `${schoolName || '학교생활규정'}_분석결과.xlsx`);
  }

  return (
    <main className="page">
      <section className="hero">
        <div className="hero-inner">
          <span className="badge">학교생활규정 제·개정 컨설팅 Draft 생성기</span>
          <h1>학교생활규정 개정 지원 웹앱</h1>
          <p>
            학교생활규정 텍스트를 붙여넣으면 2026학년도 점검표 기준으로 15개 항목을 자동 점검하고,
            현행 문제 문구·개정 사유·개정안 초안을 생성합니다. 최종 법적 판단이 아니라 담당자의 검토를 돕는 초안 생성 도구입니다.
          </p>
        </div>
      </section>

      <div className="container">
        <section className="card">
          <h2>1. 기본 정보와 규정 텍스트 입력</h2>
          <div className="field-row">
            <div>
              <label>학교명</label>
              <input value={schoolName} onChange={(e) => setSchoolName(e.target.value)} placeholder="예: ○○중학교" />
            </div>
            <div>
              <label>학교급</label>
              <select value={schoolLevel} onChange={(e) => setSchoolLevel(e.target.value)}>
                <option value="elementary">초등학교</option>
                <option value="middle">중학교</option>
                <option value="high">고등학교</option>
              </select>
            </div>
          </div>
          <label>학교생활규정 텍스트</label>
          <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="학교생활규정 전문 또는 점검할 조항을 붙여넣으세요." />
          <div className="actions">
            <button onClick={runAnalysis} disabled={!text.trim()}>분석하기</button>
            <button className="secondary" onClick={() => setText(sample)}>예시 텍스트 넣기</button>
            <button className="secondary" onClick={() => { setText(''); setItems([]); }}>초기화</button>
          </div>
        </section>

        <section className="notice">
          이 버전은 서버에 규정 원문을 저장하지 않고, 브라우저 안에서 텍스트를 점검합니다. 학교별 인증코드, 파일 업로드, Firebase 저장 기능은 다음 단계에서 붙이면 됩니다.
        </section>

        {items.length > 0 && (
          <>
            <section className="card">
              <h2>2. 분석 요약</h2>
              <div className="summary">
                <div className="stat">전체 항목<strong>{summary.total}</strong></div>
                <div className="stat">충족 O<strong>{summary.ok}</strong></div>
                <div className="stat">보완 필요 X<strong>{summary.no}</strong></div>
                <div className="stat">검토 필요<strong>{summary.review}</strong></div>
              </div>
              <div className="actions">
                <button onClick={downloadExcel}>엑셀 다운로드</button>
              </div>
            </section>

            <section className="card">
              <h2>3. 신구 조문 대비표 초안</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>연번</th>
                      <th>결과</th>
                      <th>컨설팅 항목</th>
                      <th>현행 / 문제 문구</th>
                      <th>개정 사유</th>
                      <th>개정안 초안</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td>{item.id}</td>
                        <td><span className={statusClass(item.status)}>{item.status}</span></td>
                        <td><div className="item-title">{item.title}</div><div className="small">{item.basis}</div></td>
                        <td>{item.current}</td>
                        <td>{item.reason}</td>
                        <td>{item.revised}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <section className="card">
          <h2>4. 표준 양식 링크 자리</h2>
          <p className="small">실제 양식 파일을 public/forms 폴더에 넣은 뒤 링크 주소를 연결하면 됩니다.</p>
          <div className="forms">
            <a className="form-link" href="#">사안 진술서</a>
            <a className="form-link" href="#">징계 사전통지서</a>
            <a className="form-link" href="#">의견 제출서</a>
            <a className="form-link" href="#">학생선도위원회 회의록</a>
            <a className="form-link" href="#">징계 의결 통지서</a>
            <a className="form-link" href="#">이의제기 신청서</a>
          </div>
        </section>
      </div>
    </main>
  );
}

function clean(text) {
  return (text || '')
    .replace(/[\u00A0\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function has(text, patterns) {
  return patterns.some((p) => p.test(text));
}

function findSnippet(originalText, patterns, fallback = '') {
  const normalized = originalText || '';
  for (const pattern of patterns) {
    const match = normalized.match(pattern);
    if (match) {
      const index = Math.max(0, match.index - 80);
      return normalized.slice(index, Math.min(normalized.length, match.index + match[0].length + 160)).replace(/\s+/g, ' ').trim();
    }
  }
  return fallback;
}

function result(id, title, status, current, reason, revised, basis) {
  return { id, title, status, current, reason, revised, basis };
}

export function analyzeRegulation(inputText, schoolLevel = 'middle') {
  const original = inputText || '';
  const text = clean(original);
  const items = [];

  const latestRefs = [/2026학년도|2026년|2026/i, /교육부\s*훈령\s*제?555호/, /교육부\s*고시\s*제?2022-33호/, /강원특별자치도교육청\s*고시\s*2025-[678]호/];
  items.push(result(
    1,
    '각종 근거 및 연도 최신화',
    has(text, latestRefs) ? 'O' : 'X',
    findSnippet(original, latestRefs, '2026학년도, 교육부 훈령 제555호, 강원특별자치도교육청 고시 2025-6/7/8호 등 최신 근거가 충분히 확인되지 않습니다.'),
    '2026학년도 제·개정 점검표는 학교생활규정의 근거 법령, 훈령, 고시, 연도 표기를 최신화하도록 요구합니다.',
    '규정 전문의 근거 법령·훈령·고시·연도 표기를 2026학년도 기준으로 최신화한다.',
    '붙임3 점검표 1번'
  ));

  const procedure = [/학생.*교원.*학부모|학생.*학부모.*교원|교원.*학생.*학부모/, /의견.*반영.*노력/, /학교운영위원회.*심의|운영위원회.*심의/];
  items.push(result(
    2,
    '개정절차 의견수렴 및 학교운영위원회 심의',
    procedure.every((p) => p.test(text)) ? 'O' : 'X',
    findSnippet(original, procedure, '학생·교원·학부모 의견수렴 및 학교운영위원회 심의 문구가 모두 확인되지 않습니다.'),
    '학교생활규정 개정 시 학생·학부모·교원의 의견을 듣고 반영하도록 노력하며, 학교운영위원회 심의를 거치는 절차가 필요합니다.',
    '학교의 장은 학교생활규정을 제·개정할 때 학생, 학부모, 교원의 의견을 듣고 그 의견을 반영하도록 노력하며, 학교운영위원회의 심의를 거쳐야 한다.',
    '초·중등교육법 시행령 제9조'
  ));

  const guidanceFields = [/특수교육대상자.*다문화학생|다문화학생.*특수교육대상자/, /용모.*복장/, /비행.*범죄/, /휴대전화\s*등\s*스마트기기|스마트기기.*올바른 사용/];
  items.push(result(
    3,
    '생활지도 가능 분야 기재',
    guidanceFields.every((p) => p.test(text)) ? 'O' : 'X',
    findSnippet(original, guidanceFields, '생활지도 분야 4가지가 모두 확인되지 않습니다.'),
    '고시는 생활지도 가능 분야에 특수교육대상자·다문화학생 인식, 용모·복장, 비행·범죄 예방, 스마트기기 사용을 포함합니다.',
    '학교의 장과 교원은 특수교육대상자와 다문화학생에 대한 인식 및 태도, 용모 및 복장, 비행 및 범죄 예방, 휴대전화 등 스마트기기의 올바른 사용 등에 관하여 학생을 지도할 수 있다.',
    '교원의 학생생활지도에 관한 고시 제8조'
  ));

  const onlyPhone = /휴대전화(?!\s*등\s*스마트기기)/.test(text);
  const smartTerm = /휴대전화\s*등\s*스마트기기|스마트기기/.test(text);
  items.push(result(
    4,
    '휴대전화 용어를 스마트기기로 변경',
    smartTerm && !onlyPhone ? 'O' : 'X',
    onlyPhone ? findSnippet(original, [/휴대전화(?!\s*등\s*스마트기기)/], '휴대전화 단독 표현이 남아 있습니다.') : findSnippet(original, [/휴대전화\s*등\s*스마트기기|스마트기기/]),
    '점검표는 기존 “휴대전화” 표현을 “휴대전화 등 스마트기기” 또는 “스마트기기”로 변경하도록 요구합니다.',
    '규정 전체의 “휴대전화”를 문맥에 따라 “휴대전화 등 스마트기기” 또는 “스마트기기”로 변경한다.',
    '붙임3 점검표 4번'
  ));

  const exceptions = [/법\s*제20조의5\s*제1항.*단서/, /장애.*보조|보조.*장애/, /교육.*목적/, /긴급.*상황/];
  items.push(result(
    5,
    '주의 단계 스마트기기 사용 제한 예외',
    exceptions.some((p) => p.test(text)) && /주의/.test(text) ? 'O' : 'X',
    findSnippet(original, exceptions, '장애 보조, 교육 목적, 긴급 상황 또는 법 제20조의5제1항 단서 예외가 확인되지 않습니다.'),
    '스마트기기 또는 물품 사용 제한 시 법 제20조의5제1항 단서에 해당하는 예외를 명시해야 합니다.',
    '수업 중 스마트기기를 사용하거나 수업에 부적합한 물품을 사용하는 경우 사용을 제한할 수 있다. 다만, 법 제20조의5제1항 단서에 해당하는 경우는 제외한다.',
    '붙임3 점검표 5번'
  ));

  const smartLimit = [/훈육/, /스마트기기/, /사용.*소지.*제한|소지.*사용.*제한/, /기준.*방법|방법.*기준/, /유형/];
  items.push(result(
    6,
    '훈육 단계 스마트기기 제한 기준·방법·유형',
    smartLimit.every((p) => p.test(text)) ? 'O' : 'X',
    findSnippet(original, smartLimit, '훈육 조항에서 스마트기기 사용·소지 제한 기준, 방법, 유형이 모두 확인되지 않습니다.'),
    '초·중등교육법은 교내 스마트기기의 사용·소지 제한 시 기준·방법·유형 등을 학칙으로 정할 수 있도록 합니다.',
    '학교의 장과 교원은 학칙으로 정하는 기준과 방법에 따라 교내 스마트기기의 사용 또는 소지를 제한할 수 있으며, 스마트기기의 유형은 휴대전화, 태블릿PC, 노트북, 스마트워치 등 교육활동에 영향을 줄 수 있는 전자기기로 한다.',
    '초·중등교육법 제20조의5'
  ));

  const storage = [/분리.?보관|분리.*보관/, /위험.*물품|안전.*위협/, /수업.*부적합|교육활동.*방해/, /스마트기기/];
  items.push(result(
    7,
    '분리·보관 가능 물품 기재',
    storage.every((p) => p.test(text)) ? 'O' : 'X',
    findSnippet(original, storage, '분리·보관 가능 물품 목록에 스마트기기 유형 물품 등이 충분히 확인되지 않습니다.'),
    '훈육 조항에는 분리·보관하여 사용·소지를 제한할 수 있는 물품을 명확히 기재해야 합니다.',
    '분리·보관할 수 있는 물품은 학생 및 교직원의 안전을 위협할 우려가 있는 물품, 수업에 부적합한 물품, 법 제20조의5제3항에 따른 스마트기기 유형에 해당하는 물품, 그 밖에 학칙으로 금지한 물품으로 한다.',
    '교원의 학생생활지도에 관한 고시 제12조, 붙임3 점검표 7번'
  ));

  const oldSeparation = /정규수업\s*외.*특정\s*장소.*분리|교실\s*밖\s*지정된\s*장소.*분리|제12조\s*제6항|제12조\s*제7항/.test(text);
  items.push(result(
    8,
    '수업방해학생 분리 방법 구법 조항 삭제·수정',
    oldSeparation ? 'X' : '검토 필요',
    oldSeparation ? findSnippet(original, [/정규수업\s*외.*특정\s*장소.*분리|교실\s*밖\s*지정된\s*장소.*분리|제12조\s*제6항|제12조\s*제7항/]) : '구법상 분리 방법 문구는 뚜렷하게 발견되지 않았습니다. 다만 조항 번호와 문맥은 사람이 최종 확인해야 합니다.',
    '기존 수업방해학생 분리 방식은 법 제20조의4 및 시행령 제40조의4의 개별학생교육지원 체계에 맞게 정비해야 합니다.',
    '기존 분리 조항 중 구 고시 제12조제6항·제7항 방식은 삭제하거나 개별학생교육지원 조항으로 이동·정비한다.',
    '초·중등교육법 제20조의4, 시행령 제40조의4'
  ));

  const oldLifeOnly = /(불응시조치|이의제기).{0,80}생활지도(?!\s*및\s*개별학생교육지원)/.test(text);
  const newLifeTerm = /생활지도\s*및\s*개별학생교육지원/.test(text);
  items.push(result(
    9,
    '불응시조치·이의제기 용어 변경',
    newLifeTerm && !oldLifeOnly ? 'O' : 'X',
    oldLifeOnly ? findSnippet(original, [/(불응시조치|이의제기).{0,80}생활지도(?!\s*및\s*개별학생교육지원)/]) : findSnippet(original, [/생활지도\s*및\s*개별학생교육지원/], '“생활지도 및 개별학생교육지원” 표현이 확인되지 않습니다.'),
    '점검표는 불응시조치와 이의제기 조항의 “생활지도”를 “생활지도 및 개별학생교육지원”으로 변경하도록 요구합니다.',
    '불응시조치 및 이의제기 관련 조항의 “생활지도”를 “생활지도 및 개별학생교육지원”으로 변경한다.',
    '붙임3 점검표 9번'
  ));

  const individualSupport = [/개별학생교육지원/, /2회\s*이상\s*주의|고성|폭언|소란/, /상담\s*또는\s*학습지원/, /보호자.*알/];
  items.push(result(
    10,
    '개별학생교육지원 조항 신설',
    individualSupport[0].test(text) && individualSupport.slice(1).some((p) => p.test(text)) ? 'O' : 'X',
    findSnippet(original, individualSupport, '개별학생교육지원 조항 또는 적용 기준·방법이 충분히 확인되지 않습니다.'),
    '개별학생교육지원은 수업 방해가 지속되는 경우 다른 학생의 학습권 보호를 위해 필요한 최소한도에서 적용되는 별도 조항입니다.',
    '학교의 장과 교원은 학생이 수업 진행이 불가능할 정도로 교육활동을 방해하여 다른 학생들의 학습권 보호가 필요한 경우 법령이 정하는 기준과 방법에 따라 개별학생교육지원을 할 수 있다.',
    '초·중등교육법 제20조의4, 시행령 제40조의4'
  ));

  const committee = [/학생선도위원회|선도위원회/, /교원\s*5인\s*이상|5인\s*이상\s*10인\s*이하/, /과반수.*출석/, /과반수.*찬성/];
  items.push(result(
    11,
    '학생선도위원회 구성 및 정족수',
    committee.every((p) => p.test(text)) ? 'O' : 'X',
    findSnippet(original, committee, '학생선도위원회 구성, 의사정족수, 의결정족수 내용이 모두 확인되지 않습니다.'),
    '학생선도위원회의 구성과 의사정족수·의결정족수를 규정에 명확히 기재해야 합니다.',
    '학생선도위원회는 교원 5인 이상 10인 이하로 구성하며, 재적위원 과반수의 출석으로 개회하고 출석위원 과반수의 찬성으로 의결한다.',
    '붙임3 점검표 11번'
  ));

  const notice = [/10일\s*전|10일\s*전까지|10일\s*이상/, /서면/, /통지|사전통지/];
  items.push(result(
    12,
    '징계 심의 10일 전 서면 통지',
    notice.every((p) => p.test(text)) ? 'O' : 'X',
    findSnippet(original, notice, '징계 심의 10일 전까지 서면 통지 문구가 확인되지 않습니다.'),
    '징계 심의 전에는 학생과 보호자에게 10일 전까지 서면으로 통지하는 절차가 필요합니다.',
    '학교의 장은 학생선도위원회 개최 10일 전까지 징계 사유, 일시, 장소, 의견진술 기회 등을 학생 및 보호자에게 서면으로 통지한다.',
    '행정절차법 제21조, 붙임3 점검표 12번'
  ));

  const punishments = [/학교\s*내의?\s*봉사/, /사회봉사/, /특별교육이수/, /출석정지/, /1회\s*10일\s*이내/, /연간\s*30일\s*이내/];
  const illegalPunish = /교내봉사|반성문\s*징계|성찰하는\s*글쓰기\s*징계|근신|유기정학|무기정학/.test(text);
  const hasExpulsion = /퇴학처분/.test(text);
  let punishStatus = punishments.every((p) => p.test(text)) && !illegalPunish ? 'O' : 'X';
  if ((schoolLevel === 'elementary' || schoolLevel === 'middle') && hasExpulsion) punishStatus = 'X';
  items.push(result(
    13,
    '법정 징계 5종 외 징계 금지',
    punishStatus,
    illegalPunish ? findSnippet(original, [/교내봉사|반성문\s*징계|성찰하는\s*글쓰기\s*징계|근신|유기정학|무기정학/]) : findSnippet(original, punishments, '징계 종류 5종 또는 출석정지 기간 제한이 명확히 확인되지 않습니다.'),
    '징계는 학교내의 봉사, 사회봉사, 특별교육이수, 출석정지, 퇴학처분의 법정 유형 안에서 운영해야 하며, 초·중학교는 퇴학처분을 둘 수 없습니다.',
    schoolLevel === 'high' ? '학생 징계는 학교내의 봉사, 사회봉사, 특별교육이수, 1회 10일 이내·연간 30일 이내의 출석정지, 퇴학처분으로 한다.' : '학생 징계는 학교내의 봉사, 사회봉사, 특별교육이수, 1회 10일 이내·연간 30일 이내의 출석정지로 한다. 의무교육 과정에서는 퇴학처분을 적용하지 않는다.',
    '초·중등교육법 제18조, 시행령 제31조'
  ));

  const opinion = [/의견.*진술|진술.*의견/, /보호자.*의견|학생.*의견/, /증거.*제출|소명/];
  items.push(result(
    14,
    '학생·보호자 의견 진술 기회 부여',
    opinion.some((p) => p.test(text)) && /징계|선도위원회/.test(text) ? 'O' : 'X',
    findSnippet(original, opinion, '징계 심의 시 학생 또는 보호자의 의견 진술 기회 문구가 확인되지 않습니다.'),
    '징계 심의 시 학생 또는 보호자에게 의견을 진술하고 자료를 제출할 기회를 보장해야 합니다.',
    '학생선도위원회는 징계 심의 시 학생 및 보호자에게 출석하여 의견을 진술하고 증거자료를 제출할 기회를 부여하여야 한다.',
    '초·중등교육법 제18조, 시행령 제31조'
  ));

  const humanRightsRisk = [/이성교제.*금지|교제.*금지|외부단체.*활동.*금지|두발.*길이|머리.*길이|파마.*금지|염색.*금지|양말.*색|스타킹.*색|속옷|외투.*금지/];
  const riskFound = has(text, humanRightsRisk);
  items.push(result(
    15,
    '인권 침해 소지 조항 점검',
    riskFound ? 'X' : '검토 필요',
    riskFound ? findSnippet(original, humanRightsRisk) : '명백한 위험 키워드는 발견되지 않았습니다. 다만 인권 침해 여부는 문맥에 따라 달라 최종 검토가 필요합니다.',
    '점검표는 학생 간 교제 제한, 외부단체 활동 제한, 머리 길이·형태, 양말·스타킹·속옷·외투 제한 등 인권 침해 소지가 있는 조항을 전체적으로 점검하도록 요구합니다.',
    '학생의 기본권을 과도하게 제한하는 표현은 삭제하거나 교육 목적상 필요한 최소한의 범위로 수정한다.',
    '붙임3 점검표 15번'
  ));

  return items;
}

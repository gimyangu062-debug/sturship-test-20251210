export interface Textbook {
  id: string;
  subject: string;
  publisher: string;
  author: string;
  textbookName: string;
  schoolLevel: "elementary" | "middle" | "high";
  grade?: number;
}

export const textbookData: Textbook[] = [
  // 초등학교 국어
  { id: "el-kor-mirae-1", subject: "국어", publisher: "미래엔", author: "김종철 외", textbookName: "초등 국어", schoolLevel: "elementary" },
  { id: "el-kor-chunjae-1", subject: "국어", publisher: "천재교육", author: "박영목 외", textbookName: "초등 국어", schoolLevel: "elementary" },
  { id: "el-kor-dongah-1", subject: "국어", publisher: "동아출판", author: "이삼형 외", textbookName: "초등 국어", schoolLevel: "elementary" },
  
  // 초등학교 수학
  { id: "el-math-mirae-1", subject: "수학", publisher: "미래엔", author: "장혜원 외", textbookName: "초등 수학", schoolLevel: "elementary" },
  { id: "el-math-chunjae-1", subject: "수학", publisher: "천재교육", author: "류희찬 외", textbookName: "초등 수학", schoolLevel: "elementary" },
  { id: "el-math-visang-1", subject: "수학", publisher: "비상교육", author: "김성여 외", textbookName: "초등 수학", schoolLevel: "elementary" },
  
  // 초등학교 사회
  { id: "el-soc-mirae-1", subject: "사회", publisher: "미래엔", author: "김정인 외", textbookName: "초등 사회", schoolLevel: "elementary" },
  { id: "el-soc-chunjae-1", subject: "사회", publisher: "천재교육", author: "박용조 외", textbookName: "초등 사회", schoolLevel: "elementary" },
  
  // 초등학교 과학
  { id: "el-sci-mirae-1", subject: "과학", publisher: "미래엔", author: "현종오 외", textbookName: "초등 과학", schoolLevel: "elementary" },
  { id: "el-sci-chunjae-1", subject: "과학", publisher: "천재교육", author: "이상원 외", textbookName: "초등 과학", schoolLevel: "elementary" },
  { id: "el-sci-dongah-1", subject: "과학", publisher: "동아출판", author: "박일우 외", textbookName: "초등 과학", schoolLevel: "elementary" },
  
  // 초등학교 영어
  { id: "el-eng-chunjae-1", subject: "영어", publisher: "천재교육", author: "함순애 외", textbookName: "초등 영어", schoolLevel: "elementary" },
  { id: "el-eng-ybjung-1", subject: "영어", publisher: "YBM", author: "김혜리 외", textbookName: "초등 영어", schoolLevel: "elementary" },
  { id: "el-eng-dongah-1", subject: "영어", publisher: "동아출판", author: "윤정미 외", textbookName: "초등 영어", schoolLevel: "elementary" },
  
  // 중학교 국어
  { id: "mid-kor-mirae-1", subject: "국어", publisher: "미래엔", author: "신유식 외", textbookName: "중학 국어", schoolLevel: "middle" },
  { id: "mid-kor-chunjae-1", subject: "국어", publisher: "천재교육", author: "박영목 외", textbookName: "중학 국어", schoolLevel: "middle" },
  { id: "mid-kor-visang-1", subject: "국어", publisher: "비상교육", author: "김진수 외", textbookName: "중학 국어", schoolLevel: "middle" },
  { id: "mid-kor-dongah-1", subject: "국어", publisher: "동아출판", author: "이삼형 외", textbookName: "중학 국어", schoolLevel: "middle" },
  { id: "mid-kor-jihaksa-1", subject: "국어", publisher: "지학사", author: "이도영 외", textbookName: "중학 국어", schoolLevel: "middle" },
  { id: "mid-kor-kumsung-1", subject: "국어", publisher: "금성출판사", author: "류수열 외", textbookName: "중학 국어", schoolLevel: "middle" },
  
  // 중학교 수학
  { id: "mid-math-mirae-1", subject: "수학", publisher: "미래엔", author: "황선욱 외", textbookName: "중학 수학", schoolLevel: "middle" },
  { id: "mid-math-chunjae-1", subject: "수학", publisher: "천재교육", author: "류희찬 외", textbookName: "중학 수학", schoolLevel: "middle" },
  { id: "mid-math-visang-1", subject: "수학", publisher: "비상교육", author: "김원경 외", textbookName: "중학 수학", schoolLevel: "middle" },
  { id: "mid-math-dongah-1", subject: "수학", publisher: "동아출판", author: "강옥기 외", textbookName: "중학 수학", schoolLevel: "middle" },
  { id: "mid-math-jihaksa-1", subject: "수학", publisher: "지학사", author: "장경윤 외", textbookName: "중학 수학", schoolLevel: "middle" },
  { id: "mid-math-kumsung-1", subject: "수학", publisher: "금성출판사", author: "고호경 외", textbookName: "중학 수학", schoolLevel: "middle" },
  
  // 중학교 영어
  { id: "mid-eng-mirae-1", subject: "영어", publisher: "미래엔", author: "최연희 외", textbookName: "중학 영어", schoolLevel: "middle" },
  { id: "mid-eng-chunjae-1", subject: "영어", publisher: "천재교육", author: "이재영 외", textbookName: "중학 영어", schoolLevel: "middle" },
  { id: "mid-eng-visang-1", subject: "영어", publisher: "비상교육", author: "김진완 외", textbookName: "중학 영어", schoolLevel: "middle" },
  { id: "mid-eng-dongah-1", subject: "영어", publisher: "동아출판", author: "윤정미 외", textbookName: "중학 영어", schoolLevel: "middle" },
  { id: "mid-eng-ybjung-1", subject: "영어", publisher: "YBM", author: "박준언 외", textbookName: "중학 영어", schoolLevel: "middle" },
  { id: "mid-eng-neungyule-1", subject: "영어", publisher: "능률교육", author: "김성곤 외", textbookName: "중학 영어", schoolLevel: "middle" },
  
  // 중학교 사회
  { id: "mid-soc-mirae-1", subject: "사회", publisher: "미래엔", author: "김진수 외", textbookName: "중학 사회", schoolLevel: "middle" },
  { id: "mid-soc-chunjae-1", subject: "사회", publisher: "천재교육", author: "박형준 외", textbookName: "중학 사회", schoolLevel: "middle" },
  { id: "mid-soc-visang-1", subject: "사회", publisher: "비상교육", author: "최성길 외", textbookName: "중학 사회", schoolLevel: "middle" },
  { id: "mid-soc-dongah-1", subject: "사회", publisher: "동아출판", author: "김영순 외", textbookName: "중학 사회", schoolLevel: "middle" },
  { id: "mid-soc-jihaksa-1", subject: "사회", publisher: "지학사", author: "이진석 외", textbookName: "중학 사회", schoolLevel: "middle" },
  
  // 중학교 과학
  { id: "mid-sci-mirae-1", subject: "과학", publisher: "미래엔", author: "김성진 외", textbookName: "중학 과학", schoolLevel: "middle" },
  { id: "mid-sci-chunjae-1", subject: "과학", publisher: "천재교육", author: "이상원 외", textbookName: "중학 과학", schoolLevel: "middle" },
  { id: "mid-sci-visang-1", subject: "과학", publisher: "비상교육", author: "임태훈 외", textbookName: "중학 과학", schoolLevel: "middle" },
  { id: "mid-sci-dongah-1", subject: "과학", publisher: "동아출판", author: "김호련 외", textbookName: "중학 과학", schoolLevel: "middle" },
  { id: "mid-sci-kumsung-1", subject: "과학", publisher: "금성출판사", author: "이문원 외", textbookName: "중학 과학", schoolLevel: "middle" },
  
  // 중학교 역사
  { id: "mid-his-mirae-1", subject: "역사", publisher: "미래엔", author: "김형종 외", textbookName: "중학 역사", schoolLevel: "middle" },
  { id: "mid-his-chunjae-1", subject: "역사", publisher: "천재교육", author: "주진오 외", textbookName: "중학 역사", schoolLevel: "middle" },
  { id: "mid-his-visang-1", subject: "역사", publisher: "비상교육", author: "조한욱 외", textbookName: "중학 역사", schoolLevel: "middle" },
  { id: "mid-his-dongah-1", subject: "역사", publisher: "동아출판", author: "이문기 외", textbookName: "중학 역사", schoolLevel: "middle" },
  { id: "mid-his-jihaksa-1", subject: "역사", publisher: "지학사", author: "정재정 외", textbookName: "중학 역사", schoolLevel: "middle" },
  
  // 중학교 정보
  { id: "mid-info-mirae-1", subject: "정보", publisher: "미래엔", author: "이원규 외", textbookName: "중학 정보", schoolLevel: "middle" },
  { id: "mid-info-chunjae-1", subject: "정보", publisher: "천재교육", author: "김현철 외", textbookName: "중학 정보", schoolLevel: "middle" },
  { id: "mid-info-dongah-1", subject: "정보", publisher: "동아출판", author: "이영준 외", textbookName: "중학 정보", schoolLevel: "middle" },
  { id: "mid-info-kumsung-1", subject: "정보", publisher: "금성출판사", author: "현동림 외", textbookName: "중학 정보", schoolLevel: "middle" },
  
  // 고등학교 국어 (공통국어1, 공통국어2)
  { id: "hi-kor1-mirae-1", subject: "공통국어1", publisher: "미래엔", author: "신유식 외", textbookName: "공통국어1", schoolLevel: "high", grade: 1 },
  { id: "hi-kor1-chunjae-1", subject: "공통국어1", publisher: "천재교육", author: "박영목 외", textbookName: "공통국어1", schoolLevel: "high", grade: 1 },
  { id: "hi-kor1-visang-1", subject: "공통국어1", publisher: "비상교육", author: "박안수 외", textbookName: "공통국어1", schoolLevel: "high", grade: 1 },
  { id: "hi-kor1-dongah-1", subject: "공통국어1", publisher: "동아출판", author: "이삼형 외", textbookName: "공통국어1", schoolLevel: "high", grade: 1 },
  { id: "hi-kor1-jihaksa-1", subject: "공통국어1", publisher: "지학사", author: "이도영 외", textbookName: "공통국어1", schoolLevel: "high", grade: 1 },
  { id: "hi-kor1-kumsung-1", subject: "공통국어1", publisher: "금성출판사", author: "류수열 외", textbookName: "공통국어1", schoolLevel: "high", grade: 1 },
  
  { id: "hi-kor2-mirae-1", subject: "공통국어2", publisher: "미래엔", author: "신유식 외", textbookName: "공통국어2", schoolLevel: "high", grade: 1 },
  { id: "hi-kor2-chunjae-1", subject: "공통국어2", publisher: "천재교육", author: "박영목 외", textbookName: "공통국어2", schoolLevel: "high", grade: 1 },
  { id: "hi-kor2-visang-1", subject: "공통국어2", publisher: "비상교육", author: "박안수 외", textbookName: "공통국어2", schoolLevel: "high", grade: 1 },
  { id: "hi-kor2-dongah-1", subject: "공통국어2", publisher: "동아출판", author: "이삼형 외", textbookName: "공통국어2", schoolLevel: "high", grade: 1 },
  { id: "hi-kor2-jihaksa-1", subject: "공통국어2", publisher: "지학사", author: "이도영 외", textbookName: "공통국어2", schoolLevel: "high", grade: 1 },
  { id: "hi-kor2-kumsung-1", subject: "공통국어2", publisher: "금성출판사", author: "류수열 외", textbookName: "공통국어2", schoolLevel: "high", grade: 1 },
  
  // 고등학교 수학 (공통수학1, 공통수학2)
  { id: "hi-math1-mirae-1", subject: "공통수학1", publisher: "미래엔", author: "황선욱 외", textbookName: "공통수학1", schoolLevel: "high", grade: 1 },
  { id: "hi-math1-chunjae-1", subject: "공통수학1", publisher: "천재교육", author: "류희찬 외", textbookName: "공통수학1", schoolLevel: "high", grade: 1 },
  { id: "hi-math1-visang-1", subject: "공통수학1", publisher: "비상교육", author: "김원경 외", textbookName: "공통수학1", schoolLevel: "high", grade: 1 },
  { id: "hi-math1-dongah-1", subject: "공통수학1", publisher: "동아출판", author: "박교식 외", textbookName: "공통수학1", schoolLevel: "high", grade: 1 },
  { id: "hi-math1-jihaksa-1", subject: "공통수학1", publisher: "지학사", author: "홍성복 외", textbookName: "공통수학1", schoolLevel: "high", grade: 1 },
  { id: "hi-math1-kumsung-1", subject: "공통수학1", publisher: "금성출판사", author: "배종숙 외", textbookName: "공통수학1", schoolLevel: "high", grade: 1 },
  
  { id: "hi-math2-mirae-1", subject: "공통수학2", publisher: "미래엔", author: "황선욱 외", textbookName: "공통수학2", schoolLevel: "high", grade: 1 },
  { id: "hi-math2-chunjae-1", subject: "공통수학2", publisher: "천재교육", author: "류희찬 외", textbookName: "공통수학2", schoolLevel: "high", grade: 1 },
  { id: "hi-math2-visang-1", subject: "공통수학2", publisher: "비상교육", author: "김원경 외", textbookName: "공통수학2", schoolLevel: "high", grade: 1 },
  { id: "hi-math2-dongah-1", subject: "공통수학2", publisher: "동아출판", author: "박교식 외", textbookName: "공통수학2", schoolLevel: "high", grade: 1 },
  { id: "hi-math2-jihaksa-1", subject: "공통수학2", publisher: "지학사", author: "홍성복 외", textbookName: "공통수학2", schoolLevel: "high", grade: 1 },
  { id: "hi-math2-kumsung-1", subject: "공통수학2", publisher: "금성출판사", author: "배종숙 외", textbookName: "공통수학2", schoolLevel: "high", grade: 1 },
  
  // 고등학교 영어 (공통영어1, 공통영어2)
  { id: "hi-eng1-mirae-1", subject: "공통영어1", publisher: "미래엔", author: "최연희 외", textbookName: "공통영어1", schoolLevel: "high", grade: 1 },
  { id: "hi-eng1-chunjae-1", subject: "공통영어1", publisher: "천재교육", author: "이재영 외", textbookName: "공통영어1", schoolLevel: "high", grade: 1 },
  { id: "hi-eng1-visang-1", subject: "공통영어1", publisher: "비상교육", author: "홍민표 외", textbookName: "공통영어1", schoolLevel: "high", grade: 1 },
  { id: "hi-eng1-dongah-1", subject: "공통영어1", publisher: "동아출판", author: "권혁승 외", textbookName: "공통영어1", schoolLevel: "high", grade: 1 },
  { id: "hi-eng1-ybjung-1", subject: "공통영어1", publisher: "YBM", author: "박준언 외", textbookName: "공통영어1", schoolLevel: "high", grade: 1 },
  { id: "hi-eng1-neungyule-1", subject: "공통영어1", publisher: "능률교육", author: "김성곤 외", textbookName: "공통영어1", schoolLevel: "high", grade: 1 },
  
  { id: "hi-eng2-mirae-1", subject: "공통영어2", publisher: "미래엔", author: "최연희 외", textbookName: "공통영어2", schoolLevel: "high", grade: 1 },
  { id: "hi-eng2-chunjae-1", subject: "공통영어2", publisher: "천재교육", author: "이재영 외", textbookName: "공통영어2", schoolLevel: "high", grade: 1 },
  { id: "hi-eng2-visang-1", subject: "공통영어2", publisher: "비상교육", author: "홍민표 외", textbookName: "공통영어2", schoolLevel: "high", grade: 1 },
  { id: "hi-eng2-dongah-1", subject: "공통영어2", publisher: "동아출판", author: "권혁승 외", textbookName: "공통영어2", schoolLevel: "high", grade: 1 },
  { id: "hi-eng2-ybjung-1", subject: "공통영어2", publisher: "YBM", author: "박준언 외", textbookName: "공통영어2", schoolLevel: "high", grade: 1 },
  { id: "hi-eng2-neungyule-1", subject: "공통영어2", publisher: "능률교육", author: "김성곤 외", textbookName: "공통영어2", schoolLevel: "high", grade: 1 },
  
  // 고등학교 통합사회
  { id: "hi-isoc1-mirae-1", subject: "통합사회1", publisher: "미래엔", author: "정창우 외", textbookName: "통합사회1", schoolLevel: "high", grade: 1 },
  { id: "hi-isoc1-chunjae-1", subject: "통합사회1", publisher: "천재교육", author: "박형준 외", textbookName: "통합사회1", schoolLevel: "high", grade: 1 },
  { id: "hi-isoc1-visang-1", subject: "통합사회1", publisher: "비상교육", author: "박병기 외", textbookName: "통합사회1", schoolLevel: "high", grade: 1 },
  { id: "hi-isoc1-dongah-1", subject: "통합사회1", publisher: "동아출판", author: "김영순 외", textbookName: "통합사회1", schoolLevel: "high", grade: 1 },
  { id: "hi-isoc1-jihaksa-1", subject: "통합사회1", publisher: "지학사", author: "이진석 외", textbookName: "통합사회1", schoolLevel: "high", grade: 1 },
  
  { id: "hi-isoc2-mirae-1", subject: "통합사회2", publisher: "미래엔", author: "정창우 외", textbookName: "통합사회2", schoolLevel: "high", grade: 1 },
  { id: "hi-isoc2-chunjae-1", subject: "통합사회2", publisher: "천재교육", author: "박형준 외", textbookName: "통합사회2", schoolLevel: "high", grade: 1 },
  { id: "hi-isoc2-visang-1", subject: "통합사회2", publisher: "비상교육", author: "박병기 외", textbookName: "통합사회2", schoolLevel: "high", grade: 1 },
  { id: "hi-isoc2-dongah-1", subject: "통합사회2", publisher: "동아출판", author: "김영순 외", textbookName: "통합사회2", schoolLevel: "high", grade: 1 },
  { id: "hi-isoc2-jihaksa-1", subject: "통합사회2", publisher: "지학사", author: "이진석 외", textbookName: "통합사회2", schoolLevel: "high", grade: 1 },
  
  // 고등학교 통합과학
  { id: "hi-isci1-mirae-1", subject: "통합과학1", publisher: "미래엔", author: "김성진 외", textbookName: "통합과학1", schoolLevel: "high", grade: 1 },
  { id: "hi-isci1-chunjae-1", subject: "통합과학1", publisher: "천재교육", author: "이상원 외", textbookName: "통합과학1", schoolLevel: "high", grade: 1 },
  { id: "hi-isci1-visang-1", subject: "통합과학1", publisher: "비상교육", author: "심규철 외", textbookName: "통합과학1", schoolLevel: "high", grade: 1 },
  { id: "hi-isci1-dongah-1", subject: "통합과학1", publisher: "동아출판", author: "송진웅 외", textbookName: "통합과학1", schoolLevel: "high", grade: 1 },
  { id: "hi-isci1-kumsung-1", subject: "통합과학1", publisher: "금성출판사", author: "정완호 외", textbookName: "통합과학1", schoolLevel: "high", grade: 1 },
  
  { id: "hi-isci2-mirae-1", subject: "통합과학2", publisher: "미래엔", author: "김성진 외", textbookName: "통합과학2", schoolLevel: "high", grade: 1 },
  { id: "hi-isci2-chunjae-1", subject: "통합과학2", publisher: "천재교육", author: "이상원 외", textbookName: "통합과학2", schoolLevel: "high", grade: 1 },
  { id: "hi-isci2-visang-1", subject: "통합과학2", publisher: "비상교육", author: "심규철 외", textbookName: "통합과학2", schoolLevel: "high", grade: 1 },
  { id: "hi-isci2-dongah-1", subject: "통합과학2", publisher: "동아출판", author: "송진웅 외", textbookName: "통합과학2", schoolLevel: "high", grade: 1 },
  { id: "hi-isci2-kumsung-1", subject: "통합과학2", publisher: "금성출판사", author: "정완호 외", textbookName: "통합과학2", schoolLevel: "high", grade: 1 },
  
  // 고등학교 과학탐구실험
  { id: "hi-sciexp1-mirae-1", subject: "과학탐구실험1", publisher: "미래엔", author: "박승재 외", textbookName: "과학탐구실험1", schoolLevel: "high", grade: 1 },
  { id: "hi-sciexp1-chunjae-1", subject: "과학탐구실험1", publisher: "천재교육", author: "신영준 외", textbookName: "과학탐구실험1", schoolLevel: "high", grade: 1 },
  { id: "hi-sciexp1-visang-1", subject: "과학탐구실험1", publisher: "비상교육", author: "심규철 외", textbookName: "과학탐구실험1", schoolLevel: "high", grade: 1 },
  
  { id: "hi-sciexp2-mirae-1", subject: "과학탐구실험2", publisher: "미래엔", author: "박승재 외", textbookName: "과학탐구실험2", schoolLevel: "high", grade: 1 },
  { id: "hi-sciexp2-chunjae-1", subject: "과학탐구실험2", publisher: "천재교육", author: "신영준 외", textbookName: "과학탐구실험2", schoolLevel: "high", grade: 1 },
  { id: "hi-sciexp2-visang-1", subject: "과학탐구실험2", publisher: "비상교육", author: "심규철 외", textbookName: "과학탐구실험2", schoolLevel: "high", grade: 1 },
  
  // 고등학교 한국사
  { id: "hi-khis1-mirae-1", subject: "한국사1", publisher: "미래엔", author: "한철호 외", textbookName: "한국사1", schoolLevel: "high", grade: 1 },
  { id: "hi-khis1-chunjae-1", subject: "한국사1", publisher: "천재교육", author: "주진오 외", textbookName: "한국사1", schoolLevel: "high", grade: 1 },
  { id: "hi-khis1-visang-1", subject: "한국사1", publisher: "비상교육", author: "도면회 외", textbookName: "한국사1", schoolLevel: "high", grade: 1 },
  { id: "hi-khis1-dongah-1", subject: "한국사1", publisher: "동아출판", author: "왕현종 외", textbookName: "한국사1", schoolLevel: "high", grade: 1 },
  { id: "hi-khis1-jihaksa-1", subject: "한국사1", publisher: "지학사", author: "정재정 외", textbookName: "한국사1", schoolLevel: "high", grade: 1 },
  { id: "hi-khis1-kumsung-1", subject: "한국사1", publisher: "금성출판사", author: "최준채 외", textbookName: "한국사1", schoolLevel: "high", grade: 1 },
  
  { id: "hi-khis2-mirae-1", subject: "한국사2", publisher: "미래엔", author: "한철호 외", textbookName: "한국사2", schoolLevel: "high", grade: 1 },
  { id: "hi-khis2-chunjae-1", subject: "한국사2", publisher: "천재교육", author: "주진오 외", textbookName: "한국사2", schoolLevel: "high", grade: 1 },
  { id: "hi-khis2-visang-1", subject: "한국사2", publisher: "비상교육", author: "도면회 외", textbookName: "한국사2", schoolLevel: "high", grade: 1 },
  { id: "hi-khis2-dongah-1", subject: "한국사2", publisher: "동아출판", author: "왕현종 외", textbookName: "한국사2", schoolLevel: "high", grade: 1 },
  { id: "hi-khis2-jihaksa-1", subject: "한국사2", publisher: "지학사", author: "정재정 외", textbookName: "한국사2", schoolLevel: "high", grade: 1 },
  { id: "hi-khis2-kumsung-1", subject: "한국사2", publisher: "금성출판사", author: "최준채 외", textbookName: "한국사2", schoolLevel: "high", grade: 1 },
];

export function getTextbooksBySubject(subjectName: string, schoolLevel?: "elementary" | "middle" | "high"): Textbook[] {
  return textbookData.filter(t => {
    const subjectMatch = t.subject === subjectName || t.subject.includes(subjectName) || subjectName.includes(t.subject);
    if (schoolLevel) {
      return subjectMatch && t.schoolLevel === schoolLevel;
    }
    return subjectMatch;
  });
}

export function searchTextbooks(query: string, schoolLevel?: "elementary" | "middle" | "high"): Textbook[] {
  const lowerQuery = query.toLowerCase();
  return textbookData.filter(t => {
    const matchesQuery = 
      t.subject.toLowerCase().includes(lowerQuery) ||
      t.publisher.toLowerCase().includes(lowerQuery) ||
      t.author.toLowerCase().includes(lowerQuery) ||
      t.textbookName.toLowerCase().includes(lowerQuery);
    
    if (schoolLevel) {
      return matchesQuery && t.schoolLevel === schoolLevel;
    }
    return matchesQuery;
  });
}

export function getPublishers(): string[] {
  return Array.from(new Set(textbookData.map(t => t.publisher))).sort();
}

export function getTextbooksByPublisher(publisher: string, subjectName?: string): Textbook[] {
  return textbookData.filter(t => {
    const publisherMatch = t.publisher === publisher;
    if (subjectName) {
      const subjectMatch = t.subject === subjectName || t.subject.includes(subjectName) || subjectName.includes(t.subject);
      return publisherMatch && subjectMatch;
    }
    return publisherMatch;
  });
}

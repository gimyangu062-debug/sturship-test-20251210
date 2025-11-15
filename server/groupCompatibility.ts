import type { Student } from "@shared/schema";
import { animalTypes, animalTypes2, mbtiTypes } from "@shared/schema";

export interface MemberCompatibility {
  studentId: string;
  studentName: string;
  animalTypeScore: number;
  mbtiScore: number;
  learningStyleScore: number;
  totalScore: number;
  pairScores: {
    partnerId: string;
    partnerName: string;
    animalTypeMatch: number;
    mbtiMatch: number;
    learningStyleMatch: number;
  }[];
}

export interface GroupCompatibilityResult {
  totalScore: number;
  averageScore: number;
  memberDetails: MemberCompatibility[];
}

/**
 * 동물 유형 호환성 점수 계산
 * goodWith: +3점, avoidWith: -2점, 같은 유형: -1점, 기타: +1점
 */
function calculateAnimalTypeScore(type1: string, type2: string, testType: "test1" | "test2"): number {
  if (type1 === type2) return -1;
  
  const animalList = testType === "test1" ? animalTypes : animalTypes2;
  const animal1 = animalList.find(a => a.id === type1);
  
  if (!animal1) return 0;
  
  if ('goodWith' in animal1 && animal1.goodWith && (animal1.goodWith as readonly string[]).includes(type2)) {
    return 3;
  }
  
  if ('avoidWith' in animal1 && animal1.avoidWith && (animal1.avoidWith as readonly string[]).includes(type2)) {
    return -2;
  }
  
  return 1;
}

/**
 * MBTI 호환성 점수 계산
 * goodWith: +3점, avoidWith: -2점, 같은 유형: +2점, 기타: +1점
 */
function calculateMbtiScore(mbti1: string, mbti2: string): number {
  if (mbti1 === mbti2) return 2;
  
  const mbtiInfo1 = mbtiTypes.find(m => m.id === mbti1);
  
  if (!mbtiInfo1) return 0;
  
  if ('goodWith' in mbtiInfo1 && mbtiInfo1.goodWith && (mbtiInfo1.goodWith as readonly string[]).includes(mbti2)) {
    return 3;
  }
  
  if ('avoidWith' in mbtiInfo1 && mbtiInfo1.avoidWith && (mbtiInfo1.avoidWith as readonly string[]).includes(mbti2)) {
    return -2;
  }
  
  return 1;
}

/**
 * 학습 스타일 호환성 점수 계산
 * 같은 스타일: -1점 (다양성 부족), 다른 스타일: +2점
 */
function calculateLearningStyleScore(style1: string, style2: string): number {
  return style1 === style2 ? -1 : 2;
}

/**
 * 모둠 전체의 호환성 점수 계산
 * 각 쌍(pair)을 한 번만 계산하여 중복을 방지
 */
export function calculateGroupCompatibility(
  members: Student[],
  testType: "test1" | "test2"
): GroupCompatibilityResult {
  const memberDetails: MemberCompatibility[] = [];
  
  // 먼저 각 멤버의 초기 구조를 생성
  for (const member of members) {
    memberDetails.push({
      studentId: member.id,
      studentName: member.name,
      animalTypeScore: 0,
      mbtiScore: 0,
      learningStyleScore: 0,
      totalScore: 0,
      pairScores: [],
    });
  }
  
  // 쌍(pair)을 한 번만 계산 (i < j 조건으로 중복 방지)
  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      const member1 = members[i];
      const member2 = members[j];
      
      const animalType1 = testType === "test1" ? member1.animalType1 : member1.animalType2;
      const animalType2 = testType === "test1" ? member2.animalType1 : member2.animalType2;
      const mbti1 = member1.mbti;
      const mbti2 = member2.mbti;
      const learningStyle1 = member1.learningStyle;
      const learningStyle2 = member2.learningStyle;
      
      let animalMatch = 0;
      let mbtiMatch = 0;
      let learningMatch = 0;
      
      // 동물 유형 호환성
      if (animalType1 && animalType2) {
        animalMatch = calculateAnimalTypeScore(animalType1, animalType2, testType);
        memberDetails[i].animalTypeScore += animalMatch;
        memberDetails[j].animalTypeScore += animalMatch;
      }
      
      // MBTI 호환성
      if (mbti1 && mbti2) {
        mbtiMatch = calculateMbtiScore(mbti1, mbti2);
        memberDetails[i].mbtiScore += mbtiMatch;
        memberDetails[j].mbtiScore += mbtiMatch;
      }
      
      // 학습 스타일 호환성
      if (learningStyle1 && learningStyle2) {
        learningMatch = calculateLearningStyleScore(learningStyle1, learningStyle2);
        memberDetails[i].learningStyleScore += learningMatch;
        memberDetails[j].learningStyleScore += learningMatch;
      }
      
      // member1의 관점에서 member2와의 점수 저장
      memberDetails[i].pairScores.push({
        partnerId: member2.id,
        partnerName: member2.name,
        animalTypeMatch: animalMatch,
        mbtiMatch: mbtiMatch,
        learningStyleMatch: learningMatch,
      });
      
      // member2의 관점에서 member1과의 점수 저장
      memberDetails[j].pairScores.push({
        partnerId: member1.id,
        partnerName: member1.name,
        animalTypeMatch: animalMatch,
        mbtiMatch: mbtiMatch,
        learningStyleMatch: learningMatch,
      });
    }
  }
  
  // 각 멤버의 총점 계산
  for (const detail of memberDetails) {
    detail.totalScore = detail.animalTypeScore + detail.mbtiScore + detail.learningStyleScore;
  }
  
  // 모둠 전체 점수 계산 (각 쌍의 점수 합)
  const totalScore = memberDetails.reduce((sum, m) => sum + m.totalScore, 0) / 2;
  const pairCount = (members.length * (members.length - 1)) / 2;
  const averageScore = pairCount > 0 ? totalScore / pairCount : 0;
  
  return {
    totalScore: Math.round(totalScore * 10) / 10,
    averageScore: Math.round(averageScore * 10) / 10,
    memberDetails,
  };
}

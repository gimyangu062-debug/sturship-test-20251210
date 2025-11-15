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
 */
export function calculateGroupCompatibility(
  members: Student[],
  testType: "test1" | "test2"
): GroupCompatibilityResult {
  const memberDetails: MemberCompatibility[] = [];
  
  for (const member of members) {
    const animalType = testType === "test1" ? member.animalType1 : member.animalType2;
    const mbti = member.mbti;
    const learningStyle = member.learningStyle;
    
    let animalTypeScore = 0;
    let mbtiScore = 0;
    let learningStyleScore = 0;
    const pairScores: MemberCompatibility["pairScores"] = [];
    
    // 다른 모든 모둠원과의 점수 계산
    for (const partner of members) {
      if (partner.id === member.id) continue;
      
      const partnerAnimalType = testType === "test1" ? partner.animalType1 : partner.animalType2;
      const partnerMbti = partner.mbti;
      const partnerLearningStyle = partner.learningStyle;
      
      let animalMatch = 0;
      let mbtiMatch = 0;
      let learningMatch = 0;
      
      if (animalType && partnerAnimalType) {
        animalMatch = calculateAnimalTypeScore(animalType, partnerAnimalType, testType);
        animalTypeScore += animalMatch;
      }
      
      if (mbti && partnerMbti) {
        mbtiMatch = calculateMbtiScore(mbti, partnerMbti);
        mbtiScore += mbtiMatch;
      }
      
      if (learningStyle && partnerLearningStyle) {
        learningMatch = calculateLearningStyleScore(learningStyle, partnerLearningStyle);
        learningStyleScore += learningMatch;
      }
      
      pairScores.push({
        partnerId: partner.id,
        partnerName: partner.name,
        animalTypeMatch: animalMatch,
        mbtiMatch: mbtiMatch,
        learningStyleMatch: learningMatch,
      });
    }
    
    const totalScore = animalTypeScore + mbtiScore + learningStyleScore;
    
    memberDetails.push({
      studentId: member.id,
      studentName: member.name,
      animalTypeScore,
      mbtiScore,
      learningStyleScore,
      totalScore,
      pairScores,
    });
  }
  
  // 모둠 전체 점수 계산
  const totalScore = memberDetails.reduce((sum, m) => sum + m.totalScore, 0);
  const averageScore = members.length > 0 ? totalScore / members.length : 0;
  
  return {
    totalScore,
    averageScore: Math.round(averageScore * 10) / 10,
    memberDetails,
  };
}

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { animalTypes, animalTypes2 } from "@shared/schema";
import { Users, Lightbulb, AlertTriangle, Briefcase, Heart, TrendingUp } from "lucide-react";

export default function AnimalTypeGuide() {
  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" data-testid="title-animal-type-guide">
          동물 유형 성격 가이드
        </h1>
        <p className="text-muted-foreground">
          동물 유형별 성격 특징, 강점, 주의사항, 그리고 효과적인 팀워크 방법을 안내합니다.
        </p>
      </div>

      <Tabs defaultValue="test2" className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6" data-testid="tabs-test-types">
          <TabsTrigger value="test1" data-testid="tab-test1">
            동물 유형 테스트 1 (4가지)
          </TabsTrigger>
          <TabsTrigger value="test2" data-testid="tab-test2">
            동물 유형 테스트 2 (9가지)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="test1" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            {animalTypes.map((animal) => (
              <Card key={animal.id} data-testid={`card-animal1-${animal.id}`}>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="text-4xl">{animal.emoji}</div>
                    <div>
                      <CardTitle className="text-xl flex items-center gap-2">
                        {animal.name}
                      </CardTitle>
                      <CardDescription>{animal.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm flex items-center gap-2 text-green-600 dark:text-green-400">
                      <Heart className="h-4 w-4" />
                      잘 어울리는 유형
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {animal.goodWith.map((type) => {
                        const partner = animalTypes.find((a) => a.id === type);
                        return partner ? (
                          <Badge key={type} variant="secondary" data-testid={`badge-goodwith-${animal.id}-${type}`}>
                            {partner.emoji} {partner.name}
                          </Badge>
                        ) : null;
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm flex items-center gap-2 text-amber-600 dark:text-amber-400">
                      <AlertTriangle className="h-4 w-4" />
                      주의가 필요한 유형
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {animal.avoidWith.map((type) => {
                        const partner = animalTypes.find((a) => a.id === type);
                        return partner ? (
                          <Badge key={type} variant="outline" data-testid={`badge-avoidwith-${animal.id}-${type}`}>
                            {partner.emoji} {partner.name}
                          </Badge>
                        ) : null;
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="test2" className="space-y-4">
          {animalTypes2.map((animal) => (
            <Card key={animal.id} data-testid={`card-animal2-${animal.id}`}>
              <CardHeader>
                <div className="flex items-start gap-4">
                  <div className="text-5xl">{animal.emoji}</div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <CardTitle className="text-2xl">{animal.name}</CardTitle>
                      <Badge variant="default" data-testid={`badge-type-${animal.id}`}>{animal.type}</Badge>
                      <Badge variant="secondary" data-testid={`badge-profession-${animal.id}`}>{animal.profession}</Badge>
                    </div>
                    <CardDescription className="text-base">{animal.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="font-semibold flex items-center gap-2 text-primary">
                      <TrendingUp className="h-4 w-4" />
                      주요 특징
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {animal.features.map((feature, idx) => (
                        <Badge 
                          key={idx} 
                          variant="outline" 
                          className="text-xs"
                          data-testid={`badge-feature-${animal.id}-${idx}`}
                        >
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold flex items-center gap-2 text-primary">
                      <Briefcase className="h-4 w-4" />
                      어울리는 직업
                    </h4>
                    <p className="text-sm text-muted-foreground">{animal.jobs}</p>
                  </div>
                </div>

                <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                  <h4 className="font-semibold text-amber-900 dark:text-amber-100 flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-4 w-4" />
                    주의사항
                  </h4>
                  <p className="text-sm text-amber-800 dark:text-amber-200">{animal.warning}</p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2 text-green-600 dark:text-green-400">
                    <Heart className="h-4 w-4" />
                    잘 어울리는 유형
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {animal.goodWith.map((type) => {
                      const partner = animalTypes2.find((a) => a.id === type);
                      return partner ? (
                        <Badge key={type} variant="secondary" data-testid={`badge-goodwith2-${animal.id}-${type}`}>
                          {partner.emoji} {partner.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2 text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="h-4 w-4" />
                    충돌 가능성이 있는 유형
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {animal.avoidWith.map((type) => {
                      const partner = animalTypes2.find((a) => a.id === type);
                      return partner ? (
                        <Badge key={type} variant="outline" data-testid={`badge-avoidwith2-${animal.id}-${type}`}>
                          {partner.emoji} {partner.name}
                        </Badge>
                      ) : null;
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2 text-blue-600 dark:text-blue-400">
                    <Users className="h-4 w-4" />
                    팀 활동 가이드라인
                  </h4>
                  <ul className="space-y-2">
                    {animal.teamGuidelines.map((guideline, idx) => (
                      <li 
                        key={idx} 
                        className="text-sm flex items-start gap-2"
                        data-testid={`guideline-${animal.id}-${idx}`}
                      >
                        <span className="text-blue-600 dark:text-blue-400 mt-0.5">•</span>
                        <span>{guideline}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold flex items-center gap-2 text-purple-600 dark:text-purple-400">
                    <Lightbulb className="h-4 w-4" />
                    개인 성장 팁
                  </h4>
                  <ul className="space-y-2">
                    {animal.personalTips.map((tip, idx) => (
                      <li 
                        key={idx} 
                        className="text-sm flex items-start gap-2"
                        data-testid={`tip-${animal.id}-${idx}`}
                      >
                        <span className="text-purple-600 dark:text-purple-400 mt-0.5">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}

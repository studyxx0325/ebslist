import React from 'react';

interface BottleProgressChartProps {
  totalDocuments: number;
  documentsWithMemos: number;
}

export function BottleProgressChart({ totalDocuments, documentsWithMemos }: BottleProgressChartProps) {
  // 진행률 계산 (0-100%)
  const progressPercentage = totalDocuments > 0 ? Math.round((documentsWithMemos / totalDocuments) * 100) : 0;
  
  // 병 내부 채우기 높이 (0-100%)
  const fillHeight = progressPercentage;

  return (
    <div className="flex flex-col items-center">
      {/* 제목 */}
      <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
        학습 진행률
      </h2>
      
      {/* 병 모양 차트 */}
      <div className="relative">
        <svg
          width="120"
          height="200"
          viewBox="0 0 120 200"
          className="drop-shadow-lg"
        >
          {/* 병 외곽선 */}
          <path
            d="M35 30 L35 20 Q35 15 40 15 L80 15 Q85 15 85 20 L85 30 L90 35 Q95 40 95 45 L95 170 Q95 180 85 180 L35 180 Q25 180 25 170 L25 45 Q25 40 30 35 Z"
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth="3"
            className="text-muted-foreground"
          />
          
          {/* 병 내부 배경 */}
          <path
            d="M35 30 L35 25 Q35 20 40 20 L80 20 Q85 20 85 25 L85 30 L88 33 Q90 35 90 40 L90 165 Q90 175 80 175 L40 175 Q30 175 30 165 L30 40 Q30 35 32 33 Z"
            fill="hsl(var(--muted))"
            opacity="0.3"
          />
          
          {/* 물 채우기 */}
          <defs>
            <linearGradient id="waterGradient" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.8" />
              <stop offset="50%" stopColor="hsl(var(--primary))" stopOpacity="0.6" />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.4" />
            </linearGradient>
            
            <clipPath id="bottleClip">
              <path d="M35 30 L35 25 Q35 20 40 20 L80 20 Q85 20 85 25 L85 30 L88 33 Q90 35 90 40 L90 165 Q90 175 80 175 L40 175 Q30 175 30 165 L30 40 Q30 35 32 33 Z" />
            </clipPath>
          </defs>
          
          <rect
            x="30"
            y={175 - (fillHeight * 1.45)} // 145px 높이 기준으로 계산
            width="60"
            height={fillHeight * 1.45}
            fill="url(#waterGradient)"
            clipPath="url(#bottleClip)"
            className="transition-all duration-1000 ease-out"
          />
          
          {/* 물결 효과 */}
          {fillHeight > 0 && (
            <path
              d={`M30 ${175 - (fillHeight * 1.45)} Q45 ${175 - (fillHeight * 1.45) - 3} 60 ${175 - (fillHeight * 1.45)} T90 ${175 - (fillHeight * 1.45)}`}
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="2"
              opacity="0.7"
              clipPath="url(#bottleClip)"
            >
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0; 30,0; 0,0"
                dur="3s"
                repeatCount="indefinite"
              />
            </path>
          )}
          
          {/* 병목 */}
          <rect
            x="40"
            y="15"
            width="40"
            height="15"
            fill="none"
            stroke="hsl(var(--border))"
            strokeWidth="3"
            rx="5"
          />
        </svg>
        
        {/* 퍼센티지 표시 */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-3xl font-bold text-foreground mb-1">
              {progressPercentage}%
            </div>
          </div>
        </div>
      </div>
      
      {/* 통계 정보 */}
      <div className="mt-6 text-center space-y-2">
        <div className="text-sm text-muted-foreground">
          메모 작성된 문서: <span className="font-semibold text-foreground">{documentsWithMemos}</span>개
        </div>
        <div className="text-sm text-muted-foreground">
          전체 문서: <span className="font-semibold text-foreground">{totalDocuments}</span>개
        </div>
        <div className="text-xs text-muted-foreground mt-3 px-4">
          각 문서에 메모를 작성할 때마다 진행률이 상승합니다
        </div>
      </div>
    </div>
  );
}
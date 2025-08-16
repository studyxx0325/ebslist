import React, { useState, useEffect } from 'react';
import { Calendar, Clock } from 'lucide-react';

export function CSATCountdown() {
  const [daysLeft, setDaysLeft] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const calculateDaysLeft = () => {
      const now = new Date();
      const csatDate = new Date('2025-11-13'); // 2025년 11월 13일 수능 날짜
      
      // 시간 차이를 밀리초로 계산
      const timeDiff = csatDate.getTime() - now.getTime();
      
      // 밀리초를 일수로 변환
      const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
      
      setDaysLeft(daysDiff > 0 ? daysDiff : 0);
      
      // 현재 시간 업데이트
      setCurrentTime(now.toLocaleString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
        hour: '2-digit',
        minute: '2-digit'
      }));
    };

    // 초기 계산
    calculateDaysLeft();
    
    // 매분마다 업데이트
    const interval = setInterval(calculateDaysLeft, 60000);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center">
      {/* 제목 */}
      <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
        2025 수능 D-Day
      </h2>
      
      {/* 메인 카운터 */}
      <div className="bg-gradient-to-br from-red-500/10 to-orange-500/10 border-2 border-red-500/20 rounded-3xl p-8 text-center min-w-[280px]">
        {daysLeft > 0 ? (
          <>
            <div className="text-6xl font-bold text-red-600 dark:text-red-400 mb-2">
              D-{daysLeft}
            </div>
            <div className="text-lg text-muted-foreground mb-4">
              {daysLeft}일 남았습니다
            </div>
          </>
        ) : (
          <>
            <div className="text-4xl font-bold text-green-600 dark:text-green-400 mb-2">
              수능 완료!
            </div>
            <div className="text-lg text-muted-foreground mb-4">
              수고하셨습니다
            </div>
          </>
        )}
        
        {/* 수능 날짜 */}
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-4">
          <Calendar className="h-4 w-4" />
          <span>2025년 11월 13일 (목)</span>
        </div>
        
        {/* 현재 시간 */}
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground border-t pt-4">
          <Clock className="h-3 w-3" />
          <span>{currentTime}</span>
        </div>
      </div>
      
      {/* 격려 메시지 */}
      <div className="mt-6 text-center max-w-xs">
        {daysLeft > 0 ? (
          <div className="text-sm text-muted-foreground">
            {daysLeft > 100 ? (
              "차근차근 준비해나가세요! 💪"
            ) : daysLeft > 50 ? (
              "본격적인 준비가 필요한 시기입니다! 📚"
            ) : daysLeft > 30 ? (
              "마지막 스퍼트! 집중력을 높여보세요! 🔥"
            ) : daysLeft > 7 ? (
              "막바지 정리 시간입니다! 🎯"
            ) : (
              "거의 다 왔습니다! 마지막까지 화이팅! ⭐"
            )}
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">
            새로운 시작을 응원합니다! 🎉
          </div>
        )}
      </div>
    </div>
  );
}
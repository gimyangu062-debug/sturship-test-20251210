import { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";

type TimeBlock = {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  blockDate: string;
  mission?: string;
};

type NotificationSettings = {
  enabled: boolean;
  leadTime: number;
  soundEnabled: boolean;
  isLoading?: boolean;
};

const NOTIFICATION_SOUND_URL = "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3";

function isNotificationSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function useNotification(
  timeBlocks: TimeBlock[],
  settings: NotificationSettings
) {
  const { toast } = useToast();
  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>("default");
  const notifiedBlocksRef = useRef<Set<string>>(new Set());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isNotificationSupported()) {
      setPermissionStatus(Notification.permission);
    }
  }, []);

  useEffect(() => {
    audioRef.current = new Audio(NOTIFICATION_SOUND_URL);
    audioRef.current.volume = 0.5;
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const requestPermission = useCallback(async () => {
    if (!isNotificationSupported()) {
      toast({
        title: "알림 미지원",
        description: "이 브라우저는 알림 기능을 지원하지 않습니다.",
        variant: "destructive",
      });
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      setPermissionStatus(permission);
      
      if (permission === "granted") {
        toast({
          title: "알림 허용됨",
          description: "이제 플래너 알림을 받을 수 있습니다.",
        });
        return true;
      } else {
        toast({
          title: "알림 거부됨",
          description: "브라우저 설정에서 알림을 허용해주세요.",
          variant: "destructive",
        });
        return false;
      }
    } catch (error) {
      toast({
        title: "알림 요청 실패",
        description: "알림 권한 요청 중 오류가 발생했습니다.",
        variant: "destructive",
      });
      return false;
    }
  }, [toast]);

  const playNotificationSound = useCallback(() => {
    if (settings.soundEnabled && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  }, [settings.soundEnabled]);

  const showNotification = useCallback((block: TimeBlock, minutesUntil: number) => {
    const notificationKey = `${block.id}-${block.blockDate}-${block.startTime}`;
    
    if (notifiedBlocksRef.current.has(notificationKey)) {
      return;
    }
    notifiedBlocksRef.current.add(notificationKey);

    const title = `${minutesUntil}분 후 시작`;
    const body = block.mission 
      ? `${block.title}\n미션: ${block.mission}`
      : block.title;

    playNotificationSound();

    toast({
      title: `⏰ ${title}`,
      description: body,
      duration: 10000,
    });

    if (isNotificationSupported() && permissionStatus === "granted") {
      try {
        new Notification(title, {
          body,
          icon: "/favicon.png",
          tag: notificationKey,
          requireInteraction: true,
        });
      } catch (error) {}
    }
  }, [permissionStatus, playNotificationSound, toast]);

  const checkUpcomingBlocks = useCallback(() => {
    if (settings.isLoading || !settings.enabled || !timeBlocks.length) return;

    const now = new Date();
    const today = now.toISOString().split("T")[0];

    timeBlocks.forEach((block) => {
      if (block.blockDate !== today) return;

      const [hours, minutes] = block.startTime.split(":").map(Number);
      const blockTime = new Date();
      blockTime.setHours(hours, minutes, 0, 0);

      const diffMs = blockTime.getTime() - now.getTime();
      const diffMinutes = Math.floor(diffMs / 60000);

      if (diffMinutes > 0 && diffMinutes <= settings.leadTime) {
        const notificationKey = `${block.id}-${block.blockDate}-${block.startTime}`;
        if (!notifiedBlocksRef.current.has(notificationKey)) {
          showNotification(block, diffMinutes);
        }
      }
    });
  }, [settings.isLoading, settings.enabled, settings.leadTime, timeBlocks, showNotification]);

  useEffect(() => {
    if (settings.isLoading || !settings.enabled) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    checkUpcomingBlocks();

    intervalRef.current = setInterval(checkUpcomingBlocks, 30000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [settings.isLoading, settings.enabled, checkUpcomingBlocks]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && settings.enabled && !settings.isLoading) {
        checkUpcomingBlocks();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [settings.enabled, settings.isLoading, checkUpcomingBlocks]);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    const keysToRemove: string[] = [];
    
    notifiedBlocksRef.current.forEach((key) => {
      if (!key.includes(today)) {
        keysToRemove.push(key);
      }
    });
    
    keysToRemove.forEach((key) => notifiedBlocksRef.current.delete(key));
  }, [timeBlocks]);

  const testNotification = useCallback(() => {
    playNotificationSound();
    
    toast({
      title: "⏰ 테스트 알림",
      description: "알림이 정상적으로 작동합니다!",
      duration: 5000,
    });

    if (isNotificationSupported() && permissionStatus === "granted") {
      try {
        new Notification("테스트 알림", {
          body: "플래너 알림이 정상적으로 작동합니다!",
          icon: "/favicon.png",
        });
      } catch (error) {}
    }
  }, [permissionStatus, playNotificationSound, toast]);

  return {
    permissionStatus,
    requestPermission,
    testNotification,
    isSupported: isNotificationSupported(),
  };
}

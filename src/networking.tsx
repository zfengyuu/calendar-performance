import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useIsOnline } from "@/hooks/use-is-online";

export function Networking() {
  const { isOnline, isOffline } = useIsOnline();
  const { t } = useTranslation();
  const isFirstOffLine = useRef<boolean>(false);

  useEffect(() => {
    if (isOnline && isFirstOffLine.current) {
      toast.info(t(`you_are_online`));
    }

    if (isOffline) {
      if (!isFirstOffLine.current) {
        isFirstOffLine.current = true;
      }
      toast.warning(t(`you_are_offline`));
    }
  }, [isOnline, isOffline, t]);

  return null;
}

import { useState, useEffect, useRef } from 'react';

export function useWebSocket(channel: string = 'events') {
  const [lastMessage, setLastMessage] = useState<any>(null);
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const explicitWs = (import.meta.env.VITE_WS_BASE_URL || '').replace(/\/$/, '');
    const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
    let wsBase = explicitWs;
    if (!wsBase && /^https?:\/\//i.test(apiBase)) {
      wsBase = apiBase.replace(/\/api$/i, '').replace(/^http/i, 'ws');
    }
    const wsUrl = wsBase
      ? `${wsBase}/ws/${channel}`
      : `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws/${channel}`;

    let ws: WebSocket;
    try {
      ws = new WebSocket(wsUrl);
      wsRef.current = ws;
      ws.onopen = () => setIsConnected(true);
      ws.onmessage = (event) => {
        try {
          setLastMessage(JSON.parse(event.data));
        } catch {
          setLastMessage(event.data);
        }
      };
      ws.onclose = () => setIsConnected(false);
      ws.onerror = () => setIsConnected(false);
    } catch {
      setIsConnected(false);
    }

    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, [channel]);

  return { lastMessage, isConnected };
}

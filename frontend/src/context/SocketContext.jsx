import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AuthContext } from './AuthContext';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);
  
  // Cache of registered listeners: type -> Set of callbacks
  const listenersRef = useRef(new Map());

  const addListener = (type, cb) => {
    if (!listenersRef.current.has(type)) {
      listenersRef.current.set(type, new Set());
    }
    listenersRef.current.get(type).add(cb);
  };

  const removeListener = (type, cb) => {
    if (listenersRef.current.has(type)) {
      listenersRef.current.get(type).delete(cb);
    }
  };

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.close();
      }
      setIsConnected(false);
      return;
    }

    // Connect to Spring Boot WebSocket port 8081
    const ws = new WebSocket('ws://localhost:8081/ws');
    socketRef.current = ws;

    ws.onopen = () => {
      logger("WebSocket connection established.");
      setIsConnected(true);
      
      // Auto-Subscribe user to direct notifications and chat channels
      ws.send(JSON.stringify({
        type: 'SUBSCRIBE_USER',
        userId: user.id
      }));
    };

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        logger("WebSocket received message:", payload);

        const type = payload.type;
        const listeners = listenersRef.current.get(type);
        if (listeners) {
          listeners.forEach(cb => cb(payload));
        }
      } catch (err) {
        console.error("Error parsing WebSocket payload", err);
      }
    };

    ws.onclose = () => {
      logger("WebSocket connection closed.");
      setIsConnected(false);
    };

    return () => {
      ws.close();
    };
  }, [user]);

  const subscribeToAuction = (auctionId) => {
    if (socketRef.current && isConnected) {
      socketRef.current.send(JSON.stringify({
        type: 'SUBSCRIBE_AUCTION',
        auctionId
      }));
    }
  };

  const unsubscribeFromAuction = (auctionId) => {
    if (socketRef.current && isConnected) {
      socketRef.current.send(JSON.stringify({
        type: 'UNSUBSCRIBE_AUCTION',
        auctionId
      }));
    }
  };

  const logger = (msg, ...args) => {
    console.log(`[WebSocket] ${msg}`, ...args);
  };

  return (
    <SocketContext.Provider value={{ isConnected, subscribeToAuction, unsubscribeFromAuction, addListener, removeListener }}>
      {children}
    </SocketContext.Provider>
  );
};

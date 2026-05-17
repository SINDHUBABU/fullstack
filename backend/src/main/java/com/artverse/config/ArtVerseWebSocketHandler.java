package com.artverse.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArraySet;

public class ArtVerseWebSocketHandler extends TextWebSocketHandler {
    private static final Logger logger = LoggerFactory.getLogger(ArtVerseWebSocketHandler.class);
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Map to keep track of all active user sessions: userId -> WebSocketSession
    private static final Map<Long, WebSocketSession> userSessions = new ConcurrentHashMap<>();

    // Map to keep track of auction subscriptions: auctionId -> set of WebSocketSessions
    private static final Map<Long, Set<WebSocketSession>> auctionSubscriptions = new ConcurrentHashMap<>();

    // Map to link sessionId -> userId for cleanup
    private static final Map<String, Long> sessionToUser = new ConcurrentHashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        logger.info("New WebSocket connection established: {}", session.getId());
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        String payload = message.getPayload();
        logger.info("Received WebSocket message: {}", payload);

        try {
            Map<String, Object> msgMap = objectMapper.readValue(payload, Map.class);
            String type = (String) msgMap.get("type");

            if (type == null) return;

            switch (type) {
                case "SUBSCRIBE_USER":
                    Long userId = Long.valueOf(msgMap.get("userId").toString());
                    userSessions.put(userId, session);
                    sessionToUser.put(session.getId(), userId);
                    logger.info("User {} registered WebSocket session {}", userId, session.getId());
                    session.sendMessage(new TextMessage("{\"type\":\"SYSTEM\",\"message\":\"Successfully subscribed to user updates.\"}"));
                    break;

                case "SUBSCRIBE_AUCTION":
                    Long auctionId = Long.valueOf(msgMap.get("auctionId").toString());
                    auctionSubscriptions.computeIfAbsent(auctionId, k -> new CopyOnWriteArraySet<>()).add(session);
                    logger.info("Session {} subscribed to auction {}", session.getId(), auctionId);
                    session.sendMessage(new TextMessage("{\"type\":\"SYSTEM\",\"message\":\"Subscribed to auction stream.\"}"));
                    break;

                case "UNSUBSCRIBE_AUCTION":
                    Long unSubAuctionId = Long.valueOf(msgMap.get("auctionId").toString());
                    if (auctionSubscriptions.containsKey(unSubAuctionId)) {
                        auctionSubscriptions.get(unSubAuctionId).remove(session);
                        logger.info("Session {} unsubscribed from auction {}", session.getId(), unSubAuctionId);
                    }
                    break;

                default:
                    logger.warn("Unknown message type: {}", type);
            }
        } catch (Exception e) {
            logger.error("Error processing WebSocket message", e);
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        logger.info("WebSocket connection closed: {}", session.getId());

        // Remove from userSessions mapping
        Long userId = sessionToUser.remove(session.getId());
        if (userId != null) {
            userSessions.remove(userId);
            logger.info("Cleared session mapping for user {}", userId);
        }

        // Remove from all auction subscriptions
        auctionSubscriptions.values().forEach(subscribers -> subscribers.remove(session));
    }

    // BROADCASTING UTILITY METHODS

    public void broadcastBid(Long auctionId, Object bidDetails) {
        try {
            String jsonPayload = objectMapper.writeValueAsString(Map.of(
                    "type", "BID_UPDATE",
                    "auctionId", auctionId,
                    "data", bidDetails
            ));
            TextMessage textMessage = new TextMessage(jsonPayload);
            Set<WebSocketSession> sessions = auctionSubscriptions.get(auctionId);
            if (sessions != null) {
                logger.info("Broadcasting bid update to {} subscribers for auction {}", sessions.size(), auctionId);
                for (WebSocketSession session : sessions) {
                    if (session.isOpen()) {
                        session.sendMessage(textMessage);
                    }
                }
            }
        } catch (IOException e) {
            logger.error("Failed to broadcast bid update", e);
        }
    }

    public void sendDirectMessage(Long userId, Object messageDetails) {
        WebSocketSession session = userSessions.get(userId);
        if (session != null && session.isOpen()) {
            try {
                String jsonPayload = objectMapper.writeValueAsString(Map.of(
                        "type", "CHAT_MESSAGE",
                        "data", messageDetails
                ));
                session.sendMessage(new TextMessage(jsonPayload));
                logger.info("Direct chat message sent to user {}", userId);
            } catch (IOException e) {
                logger.error("Failed to send direct chat message to user " + userId, e);
            }
        } else {
            logger.info("User {} is offline. Message saved in DB.", userId);
        }
    }

    public void sendNotification(Long userId, Object notificationDetails) {
        WebSocketSession session = userSessions.get(userId);
        if (session != null && session.isOpen()) {
            try {
                String jsonPayload = objectMapper.writeValueAsString(Map.of(
                        "type", "NOTIFICATION",
                        "data", notificationDetails
                ));
                session.sendMessage(new TextMessage(jsonPayload));
                logger.info("Notification sent via WebSocket to user {}", userId);
            } catch (IOException e) {
                logger.error("Failed to send WebSocket notification to user " + userId, e);
            }
        }
    }
}

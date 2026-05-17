package com.artverse.service;

import com.artverse.config.ArtVerseWebSocketHandler;
import com.artverse.entity.Chat;
import com.artverse.entity.User;
import com.artverse.exception.ResourceNotFoundException;
import com.artverse.repository.ChatRepository;
import com.artverse.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ChatService {
    private static final Logger logger = LoggerFactory.getLogger(ChatService.class);

    @Autowired
    private ChatRepository chatRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ArtVerseWebSocketHandler webSocketHandler;

    @Transactional
    public Chat sendMessage(String senderUsername, Long receiverId, String message) {
        User sender = userRepository.findByUsername(senderUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Sender not found: " + senderUsername));

        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new ResourceNotFoundException("Receiver not found with id: " + receiverId));

        Chat chat = Chat.builder()
                .sender(sender)
                .receiver(receiver)
                .message(message)
                .read(false)
                .build();

        Chat savedChat = chatRepository.save(chat);

        // Map payload for WebSockets
        Map<String, Object> socketPayload = new HashMap<>();
        socketPayload.put("id", savedChat.getId());
        socketPayload.put("senderId", sender.getId());
        socketPayload.put("senderUsername", sender.getUsername());
        socketPayload.put("receiverId", receiverId);
        socketPayload.put("message", message);
        socketPayload.put("sentAt", savedChat.getSentAt().toString());

        // Send via WebSocket (handles online checks in config handler)
        webSocketHandler.sendDirectMessage(receiverId, socketPayload);

        logger.info("Chat message sent from {} to user {}", senderUsername, receiverId);
        return savedChat;
    }

    @Transactional(readOnly = true)
    public List<Chat> getChatHistory(String username, Long contactId) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        return chatRepository.findChatHistory(user.getId(), contactId);
    }

    @Transactional(readOnly = true)
    public List<User> getChatContacts(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        return chatRepository.findChatPartners(user.getId());
    }

    @Transactional
    public void markAsRead(Long senderId, String receiverUsername) {
        User receiver = userRepository.findByUsername(receiverUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Receiver not found: " + receiverUsername));

        List<Chat> unread = chatRepository.findChatHistory(senderId, receiver.getId());
        unread.forEach(chat -> {
            if (chat.getReceiver().getId().equals(receiver.getId()) && !chat.isRead()) {
                chat.setRead(true);
            }
        });
        chatRepository.saveAll(unread);
    }
}

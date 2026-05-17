package com.artverse.controller;

import com.artverse.entity.Chat;
import com.artverse.entity.User;
import com.artverse.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/chat")
@CrossOrigin(origins = "*", maxAge = 3600)
public class ChatController {

    @Autowired
    private ChatService chatService;

    @PostMapping("/send")
    public ResponseEntity<Chat> sendMessage(@RequestBody Map<String, Object> request, Principal principal) {
        Long receiverId = Long.valueOf(request.get("receiverId").toString());
        String message = (String) request.get("message");

        Chat chat = chatService.sendMessage(principal.getName(), receiverId, message);
        return ResponseEntity.ok(chat);
    }

    @GetMapping("/history/{contactId}")
    public ResponseEntity<List<Chat>> getHistory(@PathVariable Long contactId, Principal principal) {
        List<Chat> history = chatService.getChatHistory(principal.getName(), contactId);
        return ResponseEntity.ok(history);
    }

    @GetMapping("/contacts")
    public ResponseEntity<List<User>> getContacts(Principal principal) {
        List<User> contacts = chatService.getChatContacts(principal.getName());
        return ResponseEntity.ok(contacts);
    }

    @PostMapping("/read/{senderId}")
    public ResponseEntity<?> markRead(@PathVariable Long senderId, Principal principal) {
        chatService.markAsRead(senderId, principal.getName());
        return ResponseEntity.ok(Map.of("message", "Messages marked as read."));
    }
}

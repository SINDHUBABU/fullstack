package com.artverse.repository;

import com.artverse.entity.Chat;
import com.artverse.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatRepository extends JpaRepository<Chat, Long> {
    @Query("SELECT c FROM Chat c WHERE (c.sender.id = :u1 AND c.receiver.id = :u2) OR (c.sender.id = :u2 AND c.receiver.id = :u1) ORDER BY c.sentAt ASC")
    List<Chat> findChatHistory(@Param("u1") Long userId1, @Param("u2") Long userId2);

    @Query("SELECT DISTINCT c.receiver FROM Chat c WHERE c.sender.id = :userId UNION SELECT DISTINCT c.sender FROM Chat c WHERE c.receiver.id = :userId")
    List<User> findChatPartners(@Param("userId") Long userId);
}

package com.artverse.repository;

import com.artverse.entity.Cart;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartRepository extends JpaRepository<Cart, Long> {
    List<Cart> findByUserId(Long userId);
    Optional<Cart> findByUserIdAndArtworkId(Long userId, Long artworkId);
    boolean existsByUserIdAndArtworkId(Long userId, Long artworkId);
    void deleteByUserIdAndArtworkId(Long userId, Long artworkId);
    void deleteByUserId(Long userId);
}

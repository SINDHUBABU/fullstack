package com.artverse.service;

import com.artverse.entity.Artwork;
import com.artverse.entity.User;
import com.artverse.entity.Wishlist;
import com.artverse.exception.BadRequestException;
import com.artverse.exception.ResourceNotFoundException;
import com.artverse.repository.ArtworkRepository;
import com.artverse.repository.UserRepository;
import com.artverse.repository.WishlistRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WishlistService {

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ArtworkRepository artworkRepository;

    @Transactional(readOnly = true)
    public List<Wishlist> getWishlistByUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
        return wishlistRepository.findByUserId(user.getId());
    }

    @Transactional
    public Wishlist addToWishlist(Long artworkId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        Artwork artwork = artworkRepository.findById(artworkId)
                .orElseThrow(() -> new ResourceNotFoundException("Artwork not found: " + artworkId));

        if (wishlistRepository.existsByUserIdAndArtworkId(user.getId(), artworkId)) {
            throw new BadRequestException("Item already in wishlist.");
        }

        Wishlist wishlist = Wishlist.builder()
                .user(user)
                .artwork(artwork)
                .build();

        return wishlistRepository.save(wishlist);
    }

    @Transactional
    public void removeFromWishlist(Long artworkId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        Wishlist wishlist = wishlistRepository.findByUserIdAndArtworkId(user.getId(), artworkId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found in wishlist."));

        wishlistRepository.delete(wishlist);
    }
}

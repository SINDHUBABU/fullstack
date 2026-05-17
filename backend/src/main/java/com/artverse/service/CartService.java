package com.artverse.service;

import com.artverse.entity.Artwork;
import com.artverse.entity.Cart;
import com.artverse.entity.User;
import com.artverse.exception.BadRequestException;
import com.artverse.exception.ResourceNotFoundException;
import com.artverse.repository.ArtworkRepository;
import com.artverse.repository.CartRepository;
import com.artverse.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CartService {

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ArtworkRepository artworkRepository;

    @Transactional(readOnly = true)
    public List<Cart> getCartByUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
        return cartRepository.findByUserId(user.getId());
    }

    @Transactional
    public Cart addToCart(Long artworkId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        Artwork artwork = artworkRepository.findById(artworkId)
                .orElseThrow(() -> new ResourceNotFoundException("Artwork not found: " + artworkId));

        if (cartRepository.existsByUserIdAndArtworkId(user.getId(), artworkId)) {
            throw new BadRequestException("Item already in cart.");
        }

        Cart cart = Cart.builder()
                .user(user)
                .artwork(artwork)
                .build();

        return cartRepository.save(cart);
    }

    @Transactional
    public void removeFromCart(Long artworkId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        Cart cart = cartRepository.findByUserIdAndArtworkId(user.getId(), artworkId)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found in cart."));

        cartRepository.delete(cart);
    }

    @Transactional
    public void clearCart(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
        cartRepository.deleteByUserId(user.getId());
    }
}

package com.artverse.controller;

import com.artverse.entity.Cart;
import com.artverse.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/cart")
@CrossOrigin(origins = "*", maxAge = 3600)
public class CartController {

    @Autowired
    private CartService cartService;

    @GetMapping
    public ResponseEntity<List<Cart>> getCart(Principal principal) {
        List<Cart> cartItems = cartService.getCartByUser(principal.getName());
        return ResponseEntity.ok(cartItems);
    }

    @PostMapping("/add")
    public ResponseEntity<Cart> addToCart(@RequestBody Map<String, Long> request, Principal principal) {
        Long artworkId = request.get("artworkId");
        Cart cart = cartService.addToCart(artworkId, principal.getName());
        return ResponseEntity.ok(cart);
    }

    @DeleteMapping("/remove/{artworkId}")
    public ResponseEntity<?> removeFromCart(@PathVariable Long artworkId, Principal principal) {
        cartService.removeFromCart(artworkId, principal.getName());
        return ResponseEntity.ok(Map.of("message", "Item removed from cart."));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<?> clearCart(Principal principal) {
        cartService.clearCart(principal.getName());
        return ResponseEntity.ok(Map.of("message", "Cart cleared successfully."));
    }
}

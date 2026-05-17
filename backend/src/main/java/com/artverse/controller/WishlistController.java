package com.artverse.controller;

import com.artverse.entity.Wishlist;
import com.artverse.service.WishlistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/wishlist")
@CrossOrigin(origins = "*", maxAge = 3600)
public class WishlistController {

    @Autowired
    private WishlistService wishlistService;

    @GetMapping
    public ResponseEntity<List<Wishlist>> getWishlist(Principal principal) {
        List<Wishlist> wishlistItems = wishlistService.getWishlistByUser(principal.getName());
        return ResponseEntity.ok(wishlistItems);
    }

    @PostMapping("/add")
    public ResponseEntity<Wishlist> addToWishlist(@RequestBody Map<String, Long> request, Principal principal) {
        Long artworkId = request.get("artworkId");
        Wishlist wishlist = wishlistService.addToWishlist(artworkId, principal.getName());
        return ResponseEntity.ok(wishlist);
    }

    @DeleteMapping("/remove/{artworkId}")
    public ResponseEntity<?> removeFromWishlist(@PathVariable Long artworkId, Principal principal) {
        wishlistService.removeFromWishlist(artworkId, principal.getName());
        return ResponseEntity.ok(Map.of("message", "Item removed from wishlist."));
    }
}

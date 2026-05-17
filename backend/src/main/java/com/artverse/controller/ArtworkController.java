package com.artverse.controller;

import com.artverse.dto.ArtworkRequest;
import com.artverse.entity.Artwork;
import com.artverse.entity.Category;
import com.artverse.entity.Review;
import com.artverse.service.ArtworkService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*", maxAge = 3600)
public class ArtworkController {

    @Autowired
    private ArtworkService artworkService;

    // PUBLIC CATALOG ENDPOINTS

    @GetMapping("/api/v1/public/artworks")
    public ResponseEntity<Page<Artwork>> getMarketplace(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        Page<Artwork> artworks = artworkService.getMarketplaceArtworks(
                category, status, minPrice, maxPrice, search, page, size, sortBy, direction);
        return ResponseEntity.ok(artworks);
    }

    @GetMapping("/api/v1/public/artworks/{id}")
    public ResponseEntity<Artwork> getArtwork(@PathVariable Long id) {
        Artwork artwork = artworkService.getArtworkById(id);
        return ResponseEntity.ok(artwork);
    }

    @GetMapping("/api/v1/public/artworks/trending")
    public ResponseEntity<List<Artwork>> getTrending() {
        return ResponseEntity.ok(artworkService.getTrendingArtworks());
    }

    @GetMapping("/api/v1/public/categories")
    public ResponseEntity<List<Category>> getCategories() {
        return ResponseEntity.ok(artworkService.getAllCategories());
    }

    @GetMapping("/api/v1/public/artworks/{id}/recommendations")
    public ResponseEntity<List<Artwork>> getRecommendations(@PathVariable Long id) {
        return ResponseEntity.ok(artworkService.getRecommendations(id));
    }

    // AUTHENTICATED CRUD ENDPOINTS

    @PostMapping("/api/v1/artworks")
    public ResponseEntity<Artwork> uploadArtwork(@Valid @RequestBody ArtworkRequest request, Principal principal) {
        Artwork artwork = artworkService.uploadArtwork(request, principal.getName());
        return ResponseEntity.ok(artwork);
    }

    @PutMapping("/api/v1/artworks/{id}")
    public ResponseEntity<Artwork> updateArtwork(
            @PathVariable Long id, @Valid @RequestBody ArtworkRequest request, Principal principal) {
        Artwork artwork = artworkService.updateArtwork(id, request, principal.getName());
        return ResponseEntity.ok(artwork);
    }

    @DeleteMapping("/api/v1/artworks/{id}")
    public ResponseEntity<?> deleteArtwork(@PathVariable Long id, Principal principal) {
        artworkService.deleteArtwork(id, principal.getName());
        return ResponseEntity.ok(Map.of("message", "Artwork deleted successfully!"));
    }

    // REVIEWS AND RATINGS

    @PostMapping("/api/v1/artworks/{id}/reviews")
    public ResponseEntity<Review> addReview(
            @PathVariable Long id, @RequestBody Map<String, Object> request, Principal principal) {
        int rating = (int) request.get("rating");
        String comment = (String) request.get("comment");
        Review review = artworkService.addReview(id, rating, comment, principal.getName());
        return ResponseEntity.ok(review);
    }

    @GetMapping("/api/v1/public/artworks/{id}/reviews")
    public ResponseEntity<List<Review>> getArtworkReviews(@PathVariable Long id) {
        return ResponseEntity.ok(artworkService.getArtworkReviews(id));
    }
}

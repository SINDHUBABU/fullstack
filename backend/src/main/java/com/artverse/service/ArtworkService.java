package com.artverse.service;

import com.artverse.dto.ArtworkRequest;
import com.artverse.entity.*;
import com.artverse.exception.BadRequestException;
import com.artverse.exception.ResourceNotFoundException;
import com.artverse.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ArtworkService {

    @Autowired
    private ArtworkRepository artworkRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private UserActivityService userActivityService;

    @Transactional(readOnly = true)
    public Page<Artwork> getMarketplaceArtworks(
            String category, String status, BigDecimal minPrice, BigDecimal maxPrice, String search,
            int page, int size, String sortBy, String direction) {

        Sort sort = direction.equalsIgnoreCase("desc") ? Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);

        ArtworkStatus artStatus = null;
        if (status != null && !status.isEmpty()) {
            try {
                artStatus = ArtworkStatus.valueOf(status.toUpperCase());
            } catch (IllegalArgumentException e) {
                // invalid status, keep null
            }
        }

        return artworkRepository.filterArtworks(
                category != null && !category.isEmpty() ? category : null,
                artStatus,
                minPrice,
                maxPrice,
                search != null && !search.isEmpty() ? search : null,
                pageable
        );
    }

    @Transactional(readOnly = true)
    public Artwork getArtworkById(Long id) {
        return artworkRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Artwork not found with id: " + id));
    }

    @Transactional
    public Artwork uploadArtwork(ArtworkRequest request, String artistUsername) {
        User artist = userRepository.findByUsername(artistUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Artist not found with username: " + artistUsername));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        Artwork artwork = Artwork.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .price(request.getPrice())
                .tags(request.getTags())
                .size(request.getSize())
                .category(category)
                .artist(artist)
                .status(ArtworkStatus.AVAILABLE)
                .approved(false) // requires admin approval by default
                .build();

        if (request.getImageUrls() != null && !request.getImageUrls().isEmpty()) {
            for (String url : request.getImageUrls()) {
                ArtworkImage img = ArtworkImage.builder()
                        .imageUrl(url)
                        .artwork(artwork)
                        .build();
                artwork.addImage(img);
            }
        } else {
            // Add a premium placeholder image if none uploaded
            ArtworkImage defaultImg = ArtworkImage.builder()
                    .imageUrl("https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop&q=80")
                    .artwork(artwork)
                    .build();
            artwork.addImage(defaultImg);
        }

        Artwork saved = artworkRepository.save(artwork);
        userActivityService.logActivity(artistUsername, "UPLOAD_ARTWORK", "Uploaded artwork '" + saved.getTitle() + "' in category '" + saved.getCategory().getName() + "' for ₹" + saved.getPrice() + ".");
        return saved;
    }

    @Transactional
    public Artwork updateArtwork(Long id, ArtworkRequest request, String artistUsername) {
        Artwork artwork = getArtworkById(id);

        if (!artwork.getArtist().getUsername().equals(artistUsername)) {
            throw new BadRequestException("You are not authorized to update this artwork.");
        }

        if (artwork.getStatus() == ArtworkStatus.SOLD) {
            throw new BadRequestException("Cannot update an artwork that has already been sold.");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with id: " + request.getCategoryId()));

        artwork.setTitle(request.getTitle());
        artwork.setDescription(request.getDescription());
        artwork.setPrice(request.getPrice());
        artwork.setTags(request.getTags());
        artwork.setSize(request.getSize());
        artwork.setCategory(category);

        if (request.getImageUrls() != null && !request.getImageUrls().isEmpty()) {
            artwork.getImages().clear();
            for (String url : request.getImageUrls()) {
                ArtworkImage img = ArtworkImage.builder()
                        .imageUrl(url)
                        .artwork(artwork)
                        .build();
                artwork.addImage(img);
            }
        }

        return artworkRepository.save(artwork);
    }

    @Transactional
    public void deleteArtwork(Long id, String artistUsername) {
        Artwork artwork = getArtworkById(id);

        if (!artwork.getArtist().getUsername().equals(artistUsername)) {
            throw new BadRequestException("You are not authorized to delete this artwork.");
        }

        if (artwork.getStatus() == ArtworkStatus.SOLD) {
            throw new BadRequestException("Cannot delete an artwork that has already been sold.");
        }

        artworkRepository.delete(artwork);
    }

    @Transactional(readOnly = true)
    public List<Artwork> getTrendingArtworks() {
        return artworkRepository.findTop6ByApprovedTrueOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public List<Artwork> getRecommendations(Long artworkId) {
        Artwork artwork = getArtworkById(artworkId);
        Pageable limit = PageRequest.of(0, 4);
        return artworkRepository.getRecommendations(artwork.getCategory().getId(), artworkId, limit);
    }

    // REVIEWS AND RATINGS

    @Transactional
    public Review addReview(Long artworkId, int rating, String comment, String reviewerUsername) {
        Artwork artwork = getArtworkById(artworkId);
        User reviewer = userRepository.findByUsername(reviewerUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + reviewerUsername));

        Review review = Review.builder()
                .artwork(artwork)
                .reviewer(reviewer)
                .rating(rating)
                .comment(comment)
                .build();

        return reviewRepository.save(review);
    }

    @Transactional(readOnly = true)
    public List<Review> getArtworkReviews(Long artworkId) {
        return reviewRepository.findByArtworkId(artworkId);
    }

    // CATEGORIES LISTING
    @Transactional(readOnly = true)
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }
}

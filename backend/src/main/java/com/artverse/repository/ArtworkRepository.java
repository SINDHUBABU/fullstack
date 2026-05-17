package com.artverse.repository;

import com.artverse.entity.Artwork;
import com.artverse.entity.ArtworkStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface ArtworkRepository extends JpaRepository<Artwork, Long> {
    List<Artwork> findByApprovedTrue();
    List<Artwork> findByArtistId(Long artistId);

    @Query("SELECT a FROM Artwork a WHERE a.approved = true " +
           "AND (:category IS NULL OR a.category.name = :category) " +
           "AND (:status IS NULL OR a.status = :status) " +
           "AND (:minPrice IS NULL OR a.price >= :minPrice) " +
           "AND (:maxPrice IS NULL OR a.price <= :maxPrice) " +
           "AND (:search IS NULL OR LOWER(a.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(a.description) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Artwork> filterArtworks(
            @Param("category") String category,
            @Param("status") ArtworkStatus status,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("search") String search,
            Pageable pageable
    );

    List<Artwork> findTop6ByApprovedTrueOrderByCreatedAtDesc();

    // AI recommendation query (simple proxy based on tag similarities and same category)
    @Query("SELECT a FROM Artwork a WHERE a.approved = true AND a.category.id = :categoryId AND a.id != :artworkId")
    List<Artwork> getRecommendations(@Param("categoryId") Long categoryId, @Param("artworkId") Long artworkId, Pageable pageable);
}

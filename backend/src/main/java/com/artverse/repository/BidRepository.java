package com.artverse.repository;

import com.artverse.entity.Bid;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BidRepository extends JpaRepository<Bid, Long> {
    List<Bid> findByAuctionIdOrderByAmountDesc(Long auctionId);
    Optional<Bid> findFirstByAuctionIdOrderByAmountDesc(Long auctionId);

    // Fraud detection query (checks how many bids a user submitted in a short time frame)
    @Query("SELECT COUNT(b) FROM Bid b WHERE b.bidder.id = :bidderId AND b.auction.id = :auctionId AND b.bidTime > :timeLimit")
    long countRecentBids(
            @Param("bidderId") Long bidderId,
            @Param("auctionId") Long auctionId,
            @Param("timeLimit") LocalDateTime timeLimit
    );
}

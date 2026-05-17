package com.artverse.repository;

import com.artverse.entity.Auction;
import com.artverse.entity.AuctionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AuctionRepository extends JpaRepository<Auction, Long> {
    List<Auction> findByStatus(AuctionStatus status);
    List<Auction> findByStatusAndEndTimeBefore(AuctionStatus status, LocalDateTime dateTime);
    List<Auction> findByStatusAndStartTimeBefore(AuctionStatus status, LocalDateTime dateTime);
}

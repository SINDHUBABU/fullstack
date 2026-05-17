package com.artverse.service;

import com.artverse.config.ArtVerseWebSocketHandler;
import com.artverse.dto.AuctionRequest;
import com.artverse.entity.*;
import com.artverse.exception.BadRequestException;
import com.artverse.exception.ResourceNotFoundException;
import com.artverse.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@EnableScheduling
public class AuctionService {
    private static final Logger logger = LoggerFactory.getLogger(AuctionService.class);

    @Autowired
    private AuctionRepository auctionRepository;

    @Autowired
    private ArtworkRepository artworkRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BidRepository bidRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private ArtVerseWebSocketHandler webSocketHandler;

    @Transactional(readOnly = true)
    public List<Auction> getAllAuctions() {
        return auctionRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Auction> getActiveAuctions() {
        return auctionRepository.findByStatus(AuctionStatus.ACTIVE);
    }

    @Transactional(readOnly = true)
    public Auction getAuctionById(Long id) {
        return auctionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Auction not found with id: " + id));
    }

    @Transactional
    public Auction scheduleAuction(AuctionRequest request) {
        Artwork artwork = artworkRepository.findById(request.getArtworkId())
                .orElseThrow(() -> new ResourceNotFoundException("Artwork not found with id: " + request.getArtworkId()));

        if (!artwork.isApproved()) {
            throw new BadRequestException("Cannot schedule an auction for an unapproved artwork.");
        }

        if (artwork.getStatus() == ArtworkStatus.SOLD || artwork.getStatus() == ArtworkStatus.AUCTION) {
            throw new BadRequestException("Artwork is already sold or listed in another active auction.");
        }

        if (request.getStartTime().isAfter(request.getEndTime())) {
            throw new BadRequestException("Auction start time must be before the end time.");
        }

        if (request.getStartTime().isBefore(LocalDateTime.now().minusMinutes(5))) {
            throw new BadRequestException("Auction start time cannot be in the past.");
        }

        Auction auction = Auction.builder()
                .artwork(artwork)
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .minBid(request.getMinBid())
                .currentHighestBid(request.getMinBid())
                .status(AuctionStatus.SCHEDULED)
                .build();

        artwork.setStatus(ArtworkStatus.AUCTION);
        artworkRepository.save(artwork);

        Auction savedAuction = auctionRepository.save(auction);
        logger.info("Successfully scheduled auction {} for artwork {}", savedAuction.getId(), artwork.getTitle());
        return savedAuction;
    }

    @Transactional
    public Bid placeBid(Long auctionId, BigDecimal amount, String bidderUsername) {
        Auction auction = getAuctionById(auctionId);
        User bidder = userRepository.findByUsername(bidderUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + bidderUsername));

        // 1. Validate Auction Status
        if (auction.getStatus() != AuctionStatus.ACTIVE) {
            throw new BadRequestException("Bidding is only allowed on active auctions.");
        }

        if (LocalDateTime.now().isBefore(auction.getStartTime()) || LocalDateTime.now().isAfter(auction.getEndTime())) {
            throw new BadRequestException("Auction is not currently running.");
        }

        // 2. Validate Artist Bid Restriction
        if (auction.getArtwork().getArtist().getId().equals(bidder.getId())) {
            throw new BadRequestException("Artists cannot bid on their own artworks!");
        }

        // 3. Validate Bid Amount
        BigDecimal minRequiredBid = auction.getCurrentHighestBid();
        // If there is already a highest bidder, the new bid must be higher
        if (auction.getHighestBidder() != null && amount.compareTo(minRequiredBid) <= 0) {
            throw new BadRequestException("Bid must be strictly higher than the current highest bid: $" + minRequiredBid);
        } else if (auction.getHighestBidder() == null && amount.compareTo(auction.getMinBid()) < 0) {
            throw new BadRequestException("Bid must be at least the minimum bid amount: $" + auction.getMinBid());
        }

        // 4. FRAUD DETECTION SIMULATION
        // Rule A: Bid frequency check (no more than 3 bids in 5 seconds from the same user)
        long recentBidsCount = bidRepository.countRecentBids(bidder.getId(), auctionId, LocalDateTime.now().minusSeconds(5));
        if (recentBidsCount >= 3) {
            logger.warn("Potential botting/fraud detected for user {}. Excessively fast bids.", bidderUsername);
            throw new BadRequestException("Bid rejected: Excessive bidding activity. Please wait a few seconds.");
        }

        // Rule B: Price jump check (no bid jump more than 400% of previous bid)
        if (auction.getHighestBidder() != null) {
            BigDecimal jumpRatio = amount.divide(auction.getCurrentHighestBid(), 2, BigDecimal.ROUND_HALF_UP);
            if (jumpRatio.compareTo(new BigDecimal("4.00")) > 0) {
                logger.warn("Abnormal bid jump detected: {} proposed jump of {}x.", bidderUsername, jumpRatio);
                throw new BadRequestException("Bid rejected: Suspiciously high bid jump. Keep bid increments reasonable.");
            }
        }

        // 5. ESCROW WALLET DEBIT & REFUND SYSTEM
        if (bidder.getBalance().compareTo(amount) < 0) {
            throw new BadRequestException("Insufficient wallet balance. Please add virtual funds.");
        }

        // Refund the previous highest bidder
        User previousBidder = auction.getHighestBidder();
        if (previousBidder != null) {
            BigDecimal refundAmount = auction.getCurrentHighestBid();
            previousBidder.setBalance(previousBidder.getBalance().add(refundAmount));
            userRepository.save(previousBidder);

            // Notify the previous bidder
            Notification outbidAlert = Notification.builder()
                    .user(previousBidder)
                    .message("Outbid alert! Someone placed a higher bid on '" + auction.getArtwork().getTitle() + "'. Refunded $" + refundAmount + " back to your wallet.")
                    .type(NotificationType.BID)
                    .build();
            notificationRepository.save(outbidAlert);
            webSocketHandler.sendNotification(previousBidder.getId(), Map.of(
                    "message", outbidAlert.getMessage(),
                    "type", "BID"
            ));
        }

        // Debit new highest bidder
        bidder.setBalance(bidder.getBalance().subtract(amount));
        userRepository.save(bidder);

        // 6. Record the Bid & Update Auction
        Bid bid = Bid.builder()
                .auction(auction)
                .bidder(bidder)
                .amount(amount)
                .detectedFraud(false)
                .build();
        Bid savedBid = bidRepository.save(bid);

        auction.setCurrentHighestBid(amount);
        auction.setHighestBidder(bidder);
        auctionRepository.save(auction);

        // 7. Broadcast bid update in Real-time via WebSockets
        webSocketHandler.broadcastBid(auctionId, Map.of(
                "highestBid", amount,
                "highestBidder", bidder.getUsername(),
                "bidTime", bid.getBidTime().toString()
        ));

        logger.info("Bid of ${} placed on auction {} by {}", amount, auctionId, bidderUsername);
        return savedBid;
    }

    // AUTOMATED SCHEDULER & STATE MACHINE FOR LIVE AUCTIONS (Runs every 10 seconds)
    @Scheduled(fixedRate = 10000)
    @Transactional
    public void processAuctionsLifecycle() {
        LocalDateTime now = LocalDateTime.now();

        // A. Start scheduled auctions whose start time has arrived
        List<Auction> scheduled = auctionRepository.findByStatus(AuctionStatus.SCHEDULED);
        for (Auction auction : scheduled) {
            if (now.isAfter(auction.getStartTime()) || now.isEqual(auction.getStartTime())) {
                auction.setStatus(AuctionStatus.ACTIVE);
                auctionRepository.save(auction);
                logger.info("[SCHEDULER] Started auction {} for artwork {}", auction.getId(), auction.getArtwork().getTitle());
            }
        }

        // B. Finalize completed auctions whose end time has passed
        List<Auction> active = auctionRepository.findByStatus(AuctionStatus.ACTIVE);
        for (Auction auction : active) {
            if (now.isAfter(auction.getEndTime())) {
                finalizeAuction(auction);
            }
        }
    }

    @Transactional
    public void finalizeAuction(Auction auction) {
        auction.setStatus(AuctionStatus.COMPLETED);
        Artwork artwork = auction.getArtwork();

        User winner = auction.getHighestBidder();
        if (winner != null) {
            BigDecimal winningAmount = auction.getCurrentHighestBid();
            artwork.setStatus(ArtworkStatus.SOLD);
            artworkRepository.save(artwork);

            // Credit the artwork creator (seller)
            User artist = artwork.getArtist();
            artist.setBalance(artist.getBalance().add(winningAmount));
            userRepository.save(artist);

            // Create Order
            Order order = Order.builder()
                    .buyer(winner)
                    .seller(artist)
                    .artwork(artwork)
                    .amount(winningAmount)
                    .orderStatus(OrderStatus.PAID) // Escrow balance automatically clears order!
                    .shippingAddress("Digital Delivery & Courier Services")
                    .build();
            Order savedOrder = orderRepository.save(order);

            // Notify winner
            Notification winAlert = Notification.builder()
                    .user(winner)
                    .message("Congratulations! You won the auction for '" + artwork.getTitle() + "' with a bid of $" + winningAmount + "!")
                    .type(NotificationType.SOLD)
                    .build();
            notificationRepository.save(winAlert);
            webSocketHandler.sendNotification(winner.getId(), Map.of("message", winAlert.getMessage(), "type", "SOLD"));

            // Notify Artist
            Notification sellAlert = Notification.builder()
                    .user(artist)
                    .message("Auction ended! Your artwork '" + artwork.getTitle() + "' was successfully sold to " + winner.getUsername() + " for $" + winningAmount + "!")
                    .type(NotificationType.SOLD)
                    .build();
            notificationRepository.save(sellAlert);
            webSocketHandler.sendNotification(artist.getId(), Map.of("message", sellAlert.getMessage(), "type", "SOLD"));

            logger.info("[SCHEDULER] Finalized auction {}: Won by {} for ${}", auction.getId(), winner.getUsername(), winningAmount);
        } else {
            // No bids placed
            artwork.setStatus(ArtworkStatus.AVAILABLE);
            artworkRepository.save(artwork);
            logger.info("[SCHEDULER] Finalized auction {}: No bids placed. Artwork reverted to AVAILABLE.", auction.getId());
        }

        auctionRepository.save(auction);
    }
}

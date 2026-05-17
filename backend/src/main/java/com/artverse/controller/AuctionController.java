package com.artverse.controller;

import com.artverse.dto.AuctionRequest;
import com.artverse.dto.BidRequest;
import com.artverse.entity.Auction;
import com.artverse.entity.Bid;
import com.artverse.service.AuctionService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@CrossOrigin(origins = "*", maxAge = 3600)
public class AuctionController {

    @Autowired
    private AuctionService auctionService;

    @GetMapping("/api/v1/public/auctions")
    public ResponseEntity<List<Auction>> getAuctions(@RequestParam(defaultValue = "false") boolean activeOnly) {
        if (activeOnly) {
            return ResponseEntity.ok(auctionService.getActiveAuctions());
        }
        return ResponseEntity.ok(auctionService.getAllAuctions());
    }

    @GetMapping("/api/v1/public/auctions/{id}")
    public ResponseEntity<Auction> getAuction(@PathVariable Long id) {
        return ResponseEntity.ok(auctionService.getAuctionById(id));
    }

    // Schedule Auction (Admin only restriction via @PreAuthorize or available to admins)
    @PostMapping("/api/v1/admin/auctions/schedule")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Auction> scheduleAuction(@Valid @RequestBody AuctionRequest request) {
        Auction auction = auctionService.scheduleAuction(request);
        return ResponseEntity.ok(auction);
    }

    @PostMapping("/api/v1/auctions/bid")
    public ResponseEntity<Bid> placeBid(@Valid @RequestBody BidRequest request, Principal principal) {
        Bid bid = auctionService.placeBid(request.getAuctionId(), request.getAmount(), principal.getName());
        return ResponseEntity.ok(bid);
    }
}

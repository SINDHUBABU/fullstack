package com.artverse.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Setter
public class AuctionRequest {
    @NotNull(message = "Artwork ID is required")
    private Long artworkId;

    @NotNull(message = "Start time is required")
    private LocalDateTime startTime;

    @NotNull(message = "End time is required")
    private LocalDateTime endTime;

    @NotNull(message = "Minimum bid is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Minimum bid must be greater than zero")
    private BigDecimal minBid;
}

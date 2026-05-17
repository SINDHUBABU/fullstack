package com.artverse.service;

import com.artverse.dto.PaymentRequest;
import com.artverse.entity.*;
import com.artverse.exception.BadRequestException;
import com.artverse.exception.ResourceNotFoundException;
import com.artverse.repository.ArtworkRepository;
import com.artverse.repository.OrderRepository;
import com.artverse.repository.PaymentRepository;
import com.artverse.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Service
public class PaymentService {
    private static final Logger logger = LoggerFactory.getLogger(PaymentService.class);

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ArtworkRepository artworkRepository;

    @Autowired
    private UserActivityService userActivityService;

    @Transactional
    public Order placeDirectOrder(Long artworkId, String shippingAddress, String buyerUsername) {
        Artwork artwork = artworkRepository.findById(artworkId)
                .orElseThrow(() -> new ResourceNotFoundException("Artwork not found with id: " + artworkId));

        if (artwork.getStatus() != ArtworkStatus.AVAILABLE) {
            throw new BadRequestException("Artwork is not available for direct purchase.");
        }

        User buyer = userRepository.findByUsername(buyerUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Buyer not found: " + buyerUsername));

        if (artwork.getArtist().getId().equals(buyer.getId())) {
            throw new BadRequestException("You cannot purchase your own artwork.");
        }

        // Create a PENDING order
        Order order = Order.builder()
                .buyer(buyer)
                .seller(artwork.getArtist())
                .artwork(artwork)
                .amount(artwork.getPrice())
                .orderStatus(OrderStatus.PENDING)
                .shippingAddress(shippingAddress)
                .build();

        Order savedOrder = orderRepository.save(order);
        logger.info("Direct purchase order created: {} by buyer {}", savedOrder.getId(), buyerUsername);
        return savedOrder;
    }

    @Transactional
    public Payment processGatewayPayment(PaymentRequest request, String buyerUsername) {
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + request.getOrderId()));

        if (order.getOrderStatus() != OrderStatus.PENDING) {
            throw new BadRequestException("This order has already been processed.");
        }

        User buyer = userRepository.findByUsername(buyerUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Buyer not found: " + buyerUsername));

        if (!order.getBuyer().getId().equals(buyer.getId())) {
            throw new BadRequestException("You are not authorized to pay for this order.");
        }

        // 1. GATEWAY SIMULATION (Auto-approves or checks wallet balance)
        BigDecimal amount = order.getAmount();
        if (buyer.getBalance().compareTo(amount) < 0) {
            // Register a failed payment
            Payment failedPayment = Payment.builder()
                    .order(order)
                    .paymentMethod(request.getPaymentMethod())
                    .transactionId(UUID.randomUUID().toString())
                    .amount(amount)
                    .status(PaymentStatus.FAILED)
                    .build();
            paymentRepository.save(failedPayment);
            throw new BadRequestException("Payment failed: Insufficient virtual wallet balance. Please add funds.");
        }

        // 2. TRANSACTIONS SETTLEMENT
        // Deduct from buyer
        buyer.setBalance(buyer.getBalance().subtract(amount));
        userRepository.save(buyer);

        // Credit to artist (seller)
        User seller = order.getSeller();
        seller.setBalance(seller.getBalance().add(amount));
        userRepository.save(seller);

        // Update Artwork Status
        Artwork artwork = order.getArtwork();
        artwork.setStatus(ArtworkStatus.SOLD);
        artworkRepository.save(artwork);

        // Update Order Status
        order.setOrderStatus(OrderStatus.PAID);
        orderRepository.save(order);

        // 3. Register Success Payment
        Payment successPayment = Payment.builder()
                .order(order)
                .paymentMethod(request.getPaymentMethod())
                .transactionId(request.getTransactionId() != null && !request.getTransactionId().isEmpty()
                        ? request.getTransactionId() : "TXN-" + System.currentTimeMillis())
                .amount(amount)
                .status(PaymentStatus.SUCCESS)
                .build();

        Payment savedPayment = paymentRepository.save(successPayment);
        logger.info("Payment settled successfully for order {}. Transaction ID: {}", order.getId(), savedPayment.getTransactionId());
        userActivityService.logActivity(buyerUsername, "BUY_ARTWORK", "Bought artwork '" + order.getArtwork().getTitle() + "' from @" + order.getSeller().getUsername() + " for ₹" + amount + ".");
        return savedPayment;
    }
}

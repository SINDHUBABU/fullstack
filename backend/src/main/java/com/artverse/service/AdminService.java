package com.artverse.service;

import com.artverse.entity.*;
import com.artverse.exception.ResourceNotFoundException;
import com.artverse.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ArtworkRepository artworkRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private AuctionRepository auctionRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private UserActivityService userActivityService;

    // USER MANAGEMENT

    @Transactional(readOnly = true)
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public User toggleUserBlock(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        user.setBlocked(!user.isBlocked());
        User saved = userRepository.save(user);
        userActivityService.logActivity("admin", "USER_MODERATION", 
            (saved.isBlocked() ? "Blocked" : "Unblocked") + " user @" + saved.getUsername() + ".");
        return saved;
    }

    @Transactional
    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
        userRepository.delete(user);
        userActivityService.logActivity("admin", "USER_MODERATION", "Deleted user @" + user.getUsername() + ".");
    }

    // ARTWORK MODERATION

    @Transactional
    public Artwork approveArtwork(Long artworkId, boolean approve) {
        Artwork artwork = artworkRepository.findById(artworkId)
                .orElseThrow(() -> new ResourceNotFoundException("Artwork not found with id: " + artworkId));
        artwork.setApproved(approve);
        Artwork saved = artworkRepository.save(artwork);
        userActivityService.logActivity("admin", "ARTWORK_MODERATION", 
            (approve ? "Approved" : "Rejected") + " artwork '" + saved.getTitle() + "' uploaded by @" + saved.getArtist().getUsername() + ".");
        return saved;
    }

    @Transactional
    public void removeArtwork(Long artworkId) {
        Artwork artwork = artworkRepository.findById(artworkId)
                .orElseThrow(() -> new ResourceNotFoundException("Artwork not found with id: " + artworkId));
        artworkRepository.delete(artwork);
    }

    // CATEGORY MANAGEMENT

    @Transactional
    public Category createCategory(Category category) {
        return categoryRepository.save(category);
    }

    // ORDERS & PAYMENTS AUDIT

    @Transactional(readOnly = true)
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    // ANALYTICS & DASHBOARD METRICS

    @Transactional(readOnly = true)
    public Map<String, Object> getDashboardAnalytics() {
        long totalUsers = userRepository.count();
        long totalArtworks = artworkRepository.count();
        long activeAuctions = auctionRepository.findByStatus(AuctionStatus.ACTIVE).size();

        List<Order> orders = orderRepository.findAll();
        BigDecimal totalSales = orders.stream()
                .filter(o -> o.getOrderStatus() == OrderStatus.PAID || o.getOrderStatus() == OrderStatus.COMPLETED)
                .map(Order::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> metrics = new HashMap<>();
        metrics.put("totalUsers", totalUsers);
        metrics.put("totalArtworks", totalArtworks);
        metrics.put("activeAuctions", activeAuctions);
        metrics.put("totalSales", totalSales);

        // Simulated distribution for UI charts
        metrics.put("monthlyRevenue", List.of(
                Map.of("month", "Jan", "sales", totalSales.multiply(new BigDecimal("0.10"))),
                Map.of("month", "Feb", "sales", totalSales.multiply(new BigDecimal("0.15"))),
                Map.of("month", "Mar", "sales", totalSales.multiply(new BigDecimal("0.20"))),
                Map.of("month", "Apr", "sales", totalSales.multiply(new BigDecimal("0.25"))),
                Map.of("month", "May", "sales", totalSales.multiply(new BigDecimal("0.30")))
        ));

        metrics.put("categoryShare", List.of(
                Map.of("category", "Paintings", "count", 45),
                Map.of("category", "Sculptures", "count", 25),
                Map.of("category", "Digital Art", "count", 30)
        ));

        return metrics;
    }
}

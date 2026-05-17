package com.artverse.controller;

import com.artverse.entity.*;
import com.artverse.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@CrossOrigin(origins = "*", maxAge = 3600)
public class AdminController {

    @Autowired
    private AdminService adminService;

    @Autowired
    private com.artverse.service.UserActivityService userActivityService;

    // USERS MODERATION

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @PostMapping("/users/{id}/toggle-block")
    public ResponseEntity<User> toggleUserBlock(@PathVariable Long id) {
        User user = adminService.toggleUserBlock(id);
        return ResponseEntity.ok(user);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        adminService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "User deleted successfully!"));
    }

    // ARTWORK APPROVALS

    @PostMapping("/artworks/{id}/approve")
    public ResponseEntity<Artwork> approveArtwork(@PathVariable Long id, @RequestParam boolean approve) {
        Artwork artwork = adminService.approveArtwork(id, approve);
        return ResponseEntity.ok(artwork);
    }

    @DeleteMapping("/artworks/{id}")
    public ResponseEntity<?> removeArtwork(@PathVariable Long id) {
        adminService.removeArtwork(id);
        return ResponseEntity.ok(Map.of("message", "Artwork removed from marketplace."));
    }

    // CATEGORIES MANAGEMENT

    @PostMapping("/categories")
    public ResponseEntity<Category> createCategory(@RequestBody Category category) {
        Category saved = adminService.createCategory(category);
        return ResponseEntity.ok(saved);
    }

    // TRANSACTIONS AUDITS

    @GetMapping("/orders")
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(adminService.getAllOrders());
    }

    @GetMapping("/payments")
    public ResponseEntity<List<Payment>> getAllPayments() {
        return ResponseEntity.ok(adminService.getAllPayments());
    }

    // ANALYTICS & DASHBOARD

    @GetMapping("/analytics")
    public ResponseEntity<Map<String, Object>> getAnalytics() {
        Map<String, Object> analytics = adminService.getDashboardAnalytics();
        return ResponseEntity.ok(analytics);
    }

    // USER ACTIVITIES
    @GetMapping("/activities")
    public ResponseEntity<List<UserActivity>> getAllActivities() {
        return ResponseEntity.ok(userActivityService.getAllActivities());
    }
}

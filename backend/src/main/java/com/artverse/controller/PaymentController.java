package com.artverse.controller;

import com.artverse.dto.PaymentRequest;
import com.artverse.entity.Order;
import com.artverse.entity.Payment;
import com.artverse.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = "*", maxAge = 3600)
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/orders/direct")
    public ResponseEntity<Order> placeDirectOrder(@RequestBody Map<String, Object> request, Principal principal) {
        Long artworkId = Long.valueOf(request.get("artworkId").toString());
        String shippingAddress = (String) request.get("shippingAddress");

        Order order = paymentService.placeDirectOrder(artworkId, shippingAddress, principal.getName());
        return ResponseEntity.ok(order);
    }

    @PostMapping("/payments/checkout")
    public ResponseEntity<Payment> checkout(@Valid @RequestBody PaymentRequest request, Principal principal) {
        Payment payment = paymentService.processGatewayPayment(request, principal.getName());
        return ResponseEntity.ok(payment);
    }
}

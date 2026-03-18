package com.dashboard.controller;

import com.dashboard.model.Order;
import com.dashboard.security.JwtUtil;
import com.dashboard.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired private OrderService orderService;
    @Autowired private JwtUtil jwtUtil;

    // ---- Helpers ----
    private String getRole(Authentication auth) {
        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .findFirst().orElse("ROLE_USER");
    }

    private Long getUserId(Authentication auth) {
        Object details = auth.getDetails();
        if (details instanceof Long) return (Long) details;
        return null;
    }

    private String getDisplayName(Authentication auth) {
        // Use email as the "created by" display; override in service with full name if needed
        return auth.getName();
    }

    // ---- GET orders (admin=all, user=own) ----
    @GetMapping
    public ResponseEntity<List<Order>> getOrders(
            @RequestParam(defaultValue = "all") String dateFilter,
            Authentication auth) {
        String role   = getRole(auth);
        Long   userId = getUserId(auth);
        return ResponseEntity.ok(orderService.getOrders(role, userId, dateFilter));
    }

    // ---- GET single order ----
    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrder(@PathVariable Long id) {
        return orderService.getOrderById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ---- POST create order (any authenticated user) ----
    @PostMapping
    public ResponseEntity<Order> createOrder(@Valid @RequestBody Order order, Authentication auth) {
        Long   userId = getUserId(auth);
        String name   = auth.getName();   // email; front-end will send createdBy name
        Order created = orderService.createOrder(order, userId, order.getCreatedBy() != null ? order.getCreatedBy() : name);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    // ---- PUT update order (ADMIN only — enforced in SecurityConfig) ----
    @PutMapping("/{id}")
    public ResponseEntity<Order> updateOrder(@PathVariable Long id,
                                              @Valid @RequestBody Order order) {
        return ResponseEntity.ok(orderService.updateOrder(id, order));
    }

    // ---- PATCH status (ADMIN only shortcut) ----
    @PatchMapping("/{id}/status")
    public ResponseEntity<Order> updateStatus(@PathVariable Long id,
                                               @RequestBody Map<String, String> body) {
        String status = body.get("status");
        return ResponseEntity.ok(orderService.updateStatus(id, status));
    }

    // ---- DELETE order (ADMIN only) ----
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteOrder(@PathVariable Long id) {
        orderService.deleteOrder(id);
        return ResponseEntity.ok(Map.of("message", "Order deleted"));
    }

    // ---- Analytics (ADMIN only) ----
    @GetMapping("/analytics/by-product")
    public ResponseEntity<List<Object[]>> byProduct() {
        return ResponseEntity.ok(orderService.getTotalAmountByProduct());
    }

    @GetMapping("/analytics/by-status")
    public ResponseEntity<List<Object[]>> byStatus() {
        return ResponseEntity.ok(orderService.getCountByStatus());
    }

    @GetMapping("/analytics/by-creator")
    public ResponseEntity<List<Object[]>> byCreator() {
        return ResponseEntity.ok(orderService.getCountByCreatedBy());
    }
}

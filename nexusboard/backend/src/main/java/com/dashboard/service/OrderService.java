package com.dashboard.service;

import com.dashboard.model.Order;
import com.dashboard.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    // Admin gets all orders; user gets only their own
    public List<Order> getOrders(String role, Long userId, String dateFilter) {
        LocalDateTime startDate = resolveStartDate(dateFilter);
        if ("ROLE_ADMIN".equals(role)) {
            return startDate == null
                    ? orderRepository.findAll()
                    : orderRepository.findByCreatedAtAfter(startDate);
        } else {
            return startDate == null
                    ? orderRepository.findByUserId(userId)
                    : orderRepository.findByUserIdAndCreatedAtAfter(userId, startDate);
        }
    }

    public Optional<Order> getOrderById(Long id) {
        return orderRepository.findById(id);
    }

    public Order createOrder(Order order, Long userId, String createdByName) {
        order.setUserId(userId);
        order.setCreatedBy(createdByName);
        order.calculateTotal();
        return orderRepository.save(order);
    }

    // Admin only — update full order including status
    public Order updateOrder(Long id, Order details) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found: " + id));
        order.setFirstName(details.getFirstName());
        order.setLastName(details.getLastName());
        order.setEmail(details.getEmail());
        order.setPhone(details.getPhone());
        order.setAddress(details.getAddress());
        order.setCity(details.getCity());
        order.setState(details.getState());
        order.setPostalCode(details.getPostalCode());
        order.setCountry(details.getCountry());
        order.setProduct(details.getProduct());
        order.setQuantity(details.getQuantity());
        order.setUnitPrice(details.getUnitPrice());
        order.setStatus(details.getStatus());
        order.setCreatedBy(details.getCreatedBy());
        order.calculateTotal();
        return orderRepository.save(order);
    }

    // Admin only — confirm/status change
    public Order updateStatus(Long id, String status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found: " + id));
        order.setStatus(status);
        return orderRepository.save(order);
    }

    public void deleteOrder(Long id) {
        orderRepository.deleteById(id);
    }

    public List<Object[]> getTotalAmountByProduct() {
        return orderRepository.getTotalAmountByProduct();
    }

    public List<Object[]> getCountByStatus() {
        return orderRepository.getCountByStatus();
    }

    public List<Object[]> getCountByCreatedBy() {
        return orderRepository.getCountByCreatedBy();
    }

    private LocalDateTime resolveStartDate(String filter) {
        if (filter == null || "all".equals(filter)) return null;
        LocalDateTime now = LocalDateTime.now();
        return switch (filter) {
            case "today"     -> now.toLocalDate().atStartOfDay();
            case "last7days" -> now.minusDays(7);
            case "last30days"-> now.minusDays(30);
            case "last90days"-> now.minusDays(90);
            default          -> null;
        };
    }
}

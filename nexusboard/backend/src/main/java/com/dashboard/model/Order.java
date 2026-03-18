package com.dashboard.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "customer_orders")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Placed-by user reference
    @Column(name = "user_id")
    private Long userId;

    @NotBlank(message = "Please fill the field")
    @Column(name = "first_name", nullable = false)
    private String firstName;

    @NotBlank(message = "Please fill the field")
    @Column(name = "last_name", nullable = false)
    private String lastName;

    @NotBlank(message = "Please fill the field")
    @Email(message = "Please enter a valid email")
    @Column(name = "email", nullable = false)
    private String email;

    @NotBlank(message = "Please fill the field")
    @Column(name = "phone", nullable = false)
    private String phone;

    @NotBlank(message = "Please fill the field")
    @Column(name = "address", nullable = false)
    private String address;

    @NotBlank(message = "Please fill the field")
    @Column(name = "city", nullable = false)
    private String city;

    @NotBlank(message = "Please fill the field")
    @Column(name = "state", nullable = false)
    private String state;

    @NotBlank(message = "Please fill the field")
    @Column(name = "postal_code", nullable = false)
    private String postalCode;

    @NotBlank(message = "Please fill the field")
    @Column(name = "country", nullable = false)
    private String country;

    @NotBlank(message = "Please fill the field")
    @Column(name = "product", nullable = false)
    private String product;

    @Min(value = 1, message = "Quantity must be at least 1")
    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    @NotNull(message = "Please fill the field")
    @Column(name = "unit_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;

    @Column(name = "total_amount", precision = 10, scale = 2)
    private BigDecimal totalAmount;

    @Column(name = "status", nullable = false)
    private String status = "Pending";

    @Column(name = "created_by")
    private String createdBy;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        calculateTotal();
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
        calculateTotal();
    }

    public void calculateTotal() {
        if (quantity != null && unitPrice != null) {
            this.totalAmount = unitPrice.multiply(BigDecimal.valueOf(quantity));
        }
    }
}

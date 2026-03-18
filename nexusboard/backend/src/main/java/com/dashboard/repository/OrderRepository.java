package com.dashboard.repository;

import com.dashboard.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserId(Long userId);

    @Query("SELECT o FROM Order o WHERE o.createdAt >= :startDate")
    List<Order> findByCreatedAtAfter(@Param("startDate") LocalDateTime startDate);

    @Query("SELECT o FROM Order o WHERE o.userId = :userId AND o.createdAt >= :startDate")
    List<Order> findByUserIdAndCreatedAtAfter(@Param("userId") Long userId,
                                               @Param("startDate") LocalDateTime startDate);

    @Query("SELECT o.product, SUM(o.totalAmount) FROM Order o GROUP BY o.product")
    List<Object[]> getTotalAmountByProduct();

    @Query("SELECT o.status, COUNT(o) FROM Order o GROUP BY o.status")
    List<Object[]> getCountByStatus();

    @Query("SELECT o.createdBy, COUNT(o) FROM Order o GROUP BY o.createdBy")
    List<Object[]> getCountByCreatedBy();
}

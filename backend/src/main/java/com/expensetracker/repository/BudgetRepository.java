package com.expensetracker.repository;

import com.expensetracker.entity.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {

    List<Budget> findByUserIdAndYearAndMonth(Long userId, Integer year, Integer month);

    Optional<Budget> findByUserIdAndCategoryIdAndYearAndMonth(
            Long userId, Long categoryId, Integer year, Integer month);

    Optional<Budget> findByUserIdAndCategoryIsNullAndYearAndMonth(
            Long userId, Integer year, Integer month);

    boolean existsByUserIdAndCategoryIdAndYearAndMonth(
            Long userId, Long categoryId, Integer year, Integer month);
}
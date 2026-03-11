package com.expensetracker.service.impl;

import com.expensetracker.dto.BudgetDTO;
import com.expensetracker.entity.Budget;
import com.expensetracker.entity.Category;
import com.expensetracker.entity.User;
import com.expensetracker.exception.ResourceNotFoundException;
import com.expensetracker.repository.BudgetRepository;
import com.expensetracker.repository.CategoryRepository;
import com.expensetracker.repository.TransactionRepository;
import com.expensetracker.service.BudgetService;
import com.expensetracker.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BudgetServiceImpl implements BudgetService {

    private final BudgetRepository budgetRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;
    private final UserService userService;

    @Override
    public List<BudgetDTO> getBudgetsByMonth(Integer year, Integer month) {
        User user = userService.getCurrentUser();
        List<Budget> budgets = budgetRepository.findByUserIdAndYearAndMonth(user.getId(), year, month);

        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        return budgets.stream()
                .map(budget -> toDTO(budget, user.getId(), startDate, endDate))
                .collect(Collectors.toList());
    }

    @Override
    public BudgetDTO getBudgetById(Long id) {
        User user = userService.getCurrentUser();
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", id));

        if (!budget.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Budget", "id", id);
        }

        LocalDate startDate = LocalDate.of(budget.getYear(), budget.getMonth(), 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        return toDTO(budget, user.getId(), startDate, endDate);
    }

    @Override
    @Transactional
    public BudgetDTO createBudget(BudgetDTO budgetDTO) {
        User user = userService.getCurrentUser();

        Category category = null;
        if (budgetDTO.getCategoryId() != null) {
            category = categoryRepository.findById(budgetDTO.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", budgetDTO.getCategoryId()));

            if (!category.getUser().getId().equals(user.getId())) {
                throw new ResourceNotFoundException("Category", "id", budgetDTO.getCategoryId());
            }

            // 检查是否已存在相同的预算
            if (budgetRepository.existsByUserIdAndCategoryIdAndYearAndMonth(
                    user.getId(), budgetDTO.getCategoryId(), budgetDTO.getYear(), budgetDTO.getMonth())) {
                throw new IllegalArgumentException("该分类在此月份已设置预算");
            }
        }

        Budget budget = Budget.builder()
                .user(user)
                .category(category)
                .amount(budgetDTO.getAmount())
                .year(budgetDTO.getYear())
                .month(budgetDTO.getMonth())
                .build();

        budget = budgetRepository.save(budget);

        LocalDate startDate = LocalDate.of(budget.getYear(), budget.getMonth(), 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        return toDTO(budget, user.getId(), startDate, endDate);
    }

    @Override
    @Transactional
    public BudgetDTO updateBudget(Long id, BudgetDTO budgetDTO) {
        User user = userService.getCurrentUser();
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", id));

        if (!budget.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Budget", "id", id);
        }

        if (budgetDTO.getAmount() != null) {
            budget.setAmount(budgetDTO.getAmount());
        }

        budget = budgetRepository.save(budget);

        LocalDate startDate = LocalDate.of(budget.getYear(), budget.getMonth(), 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());

        return toDTO(budget, user.getId(), startDate, endDate);
    }

    @Override
    @Transactional
    public void deleteBudget(Long id) {
        User user = userService.getCurrentUser();
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", "id", id));

        if (!budget.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Budget", "id", id);
        }

        budgetRepository.delete(budget);
    }

    private BudgetDTO toDTO(Budget budget, Long userId, LocalDate startDate, LocalDate endDate) {
        BigDecimal spent = BigDecimal.ZERO;

        if (budget.getCategory() != null) {
            // 计算特定分类的支出
            List<Object[]> categoryStats = transactionRepository.sumByCategory(
                    userId, Category.TransactionType.EXPENSE, startDate, endDate);
            for (Object[] stat : categoryStats) {
                if (budget.getCategory().getId().equals(stat[0])) {
                    spent = (BigDecimal) stat[1];
                    break;
                }
            }
        } else {
            // 计算总支出
            spent = transactionRepository.sumByUserIdAndTypeAndDateRange(
                    userId, Category.TransactionType.EXPENSE, startDate, endDate);
            if (spent == null) {
                spent = BigDecimal.ZERO;
            }
        }

        BigDecimal remaining = budget.getAmount().subtract(spent);
        Double percentage = budget.getAmount().compareTo(BigDecimal.ZERO) > 0
                ? spent.divide(budget.getAmount(), 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue()
                : 0.0;

        return BudgetDTO.builder()
                .id(budget.getId())
                .categoryId(budget.getCategory() != null ? budget.getCategory().getId() : null)
                .categoryName(budget.getCategory() != null ? budget.getCategory().getName() : "总预算")
                .amount(budget.getAmount())
                .year(budget.getYear())
                .month(budget.getMonth())
                .spent(spent)
                .remaining(remaining)
                .percentage(percentage)
                .createdAt(budget.getCreatedAt())
                .updatedAt(budget.getUpdatedAt())
                .build();
    }
}
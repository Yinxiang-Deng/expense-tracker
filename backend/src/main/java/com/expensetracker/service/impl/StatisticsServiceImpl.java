package com.expensetracker.service.impl;

import com.expensetracker.dto.StatisticsDTO;
import com.expensetracker.entity.Category;
import com.expensetracker.entity.Transaction;
import com.expensetracker.entity.User;
import com.expensetracker.repository.CategoryRepository;
import com.expensetracker.repository.TransactionRepository;
import com.expensetracker.service.StatisticsService;
import com.expensetracker.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StatisticsServiceImpl implements StatisticsService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final UserService userService;

    @Override
    public StatisticsDTO getMonthlyStatistics(Integer year, Integer month) {
        LocalDate startDate = LocalDate.of(year, month, 1);
        LocalDate endDate = startDate.withDayOfMonth(startDate.lengthOfMonth());
        return getStatisticsByDateRange(startDate, endDate, null);
    }

    @Override
    public StatisticsDTO getStatisticsByDateRange(LocalDate startDate, LocalDate endDate, Category.TransactionType type) {
        User user = userService.getCurrentUser();

        // 计算总收入
        BigDecimal totalIncome = transactionRepository.sumByUserIdAndTypeAndDateRange(
                user.getId(), Category.TransactionType.INCOME, startDate, endDate);
        if (totalIncome == null) totalIncome = BigDecimal.ZERO;

        // 计算总支出
        BigDecimal totalExpense = transactionRepository.sumByUserIdAndTypeAndDateRange(
                user.getId(), Category.TransactionType.EXPENSE, startDate, endDate);
        if (totalExpense == null) totalExpense = BigDecimal.ZERO;

        // 计算结余
        BigDecimal balance = totalIncome.subtract(totalExpense);

        // 获取分类统计
        List<StatisticsDTO.CategoryStatDTO> categoryStats = getCategoryStats(
                user.getId(), startDate, endDate, type != null ? type : Category.TransactionType.EXPENSE);

        // 获取每日统计
        List<StatisticsDTO.DailyStatDTO> dailyStats = getDailyStats(user.getId(), startDate, endDate);

        return StatisticsDTO.builder()
                .totalIncome(totalIncome)
                .totalExpense(totalExpense)
                .balance(balance)
                .categoryStats(categoryStats)
                .dailyStats(dailyStats)
                .build();
    }

    private List<StatisticsDTO.CategoryStatDTO> getCategoryStats(
            Long userId, LocalDate startDate, LocalDate endDate, Category.TransactionType type) {

        List<Object[]> stats = transactionRepository.sumByCategory(userId, type, startDate, endDate);

        // 获取所有分类信息
        Map<Long, Category> categoryMap = categoryRepository.findByUserIdAndType(userId, type)
                .stream()
                .collect(Collectors.toMap(Category::getId, c -> c));

        // 计算总金额用于百分比
        BigDecimal total = stats.stream()
                .map(s -> (BigDecimal) s[1])
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<StatisticsDTO.CategoryStatDTO> result = new ArrayList<>();
        for (Object[] stat : stats) {
            Long categoryId = (Long) stat[0];
            BigDecimal amount = (BigDecimal) stat[1];
            Category category = categoryMap.get(categoryId);

            if (category != null) {
                Double percentage = total.compareTo(BigDecimal.ZERO) > 0
                        ? amount.divide(total, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).doubleValue()
                        : 0.0;

                result.add(StatisticsDTO.CategoryStatDTO.builder()
                        .categoryId(categoryId)
                        .categoryName(category.getName())
                        .icon(category.getIcon())
                        .color(category.getColor())
                        .amount(amount)
                        .percentage(percentage)
                        .build());
            }
        }

        // 按金额降序排序
        result.sort((a, b) -> b.getAmount().compareTo(a.getAmount()));

        return result;
    }

    private List<StatisticsDTO.DailyStatDTO> getDailyStats(Long userId, LocalDate startDate, LocalDate endDate) {
        List<Transaction> transactions = transactionRepository.findByUserIdAndTransactionDateBetween(
                userId, startDate, endDate);

        // 按日期分组统计
        Map<LocalDate, BigDecimal[]> dailyMap = new TreeMap<>();

        // 初始化所有日期
        LocalDate current = startDate;
        while (!current.isAfter(endDate)) {
            dailyMap.put(current, new BigDecimal[]{BigDecimal.ZERO, BigDecimal.ZERO});
            current = current.plusDays(1);
        }

        // 统计每日收支
        for (Transaction t : transactions) {
            BigDecimal[] amounts = dailyMap.get(t.getTransactionDate());
            if (amounts != null) {
                if (t.getType() == Category.TransactionType.INCOME) {
                    amounts[0] = amounts[0].add(t.getAmount());
                } else {
                    amounts[1] = amounts[1].add(t.getAmount());
                }
            }
        }

        // 转换为DTO
        return dailyMap.entrySet().stream()
                .map(entry -> StatisticsDTO.DailyStatDTO.builder()
                        .date(entry.getKey().toString())
                        .income(entry.getValue()[0])
                        .expense(entry.getValue()[1])
                        .build())
                .collect(Collectors.toList());
    }
}
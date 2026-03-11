package com.expensetracker.service;

import com.expensetracker.dto.StatisticsDTO;
import com.expensetracker.entity.Category;

import java.time.LocalDate;

public interface StatisticsService {

    StatisticsDTO getMonthlyStatistics(Integer year, Integer month);

    StatisticsDTO getStatisticsByDateRange(LocalDate startDate, LocalDate endDate, Category.TransactionType type);
}
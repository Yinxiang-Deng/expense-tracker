package com.expensetracker.controller;

import com.expensetracker.dto.StatisticsDTO;
import com.expensetracker.entity.Category;
import com.expensetracker.service.StatisticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/statistics")
@RequiredArgsConstructor
public class StatisticsController {

    private final StatisticsService statisticsService;

    @GetMapping("/monthly")
    public ResponseEntity<StatisticsDTO> getMonthlyStatistics(
            @RequestParam Integer year,
            @RequestParam Integer month) {
        return ResponseEntity.ok(statisticsService.getMonthlyStatistics(year, month));
    }

    @GetMapping("/range")
    public ResponseEntity<StatisticsDTO> getStatisticsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) Category.TransactionType type) {
        return ResponseEntity.ok(statisticsService.getStatisticsByDateRange(startDate, endDate, type));
    }
}
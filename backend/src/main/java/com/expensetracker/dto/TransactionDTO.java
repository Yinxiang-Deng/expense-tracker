package com.expensetracker.dto;

import com.expensetracker.entity.Category;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionDTO {

    private Long id;

    @NotNull(message = "分类ID不能为空")
    private Long categoryId;

    private String categoryName;

    @NotNull(message = "交易类型不能为空")
    private Category.TransactionType type;

    @NotNull(message = "金额不能为空")
    @Positive(message = "金额必须大于0")
    private BigDecimal amount;

    @NotNull(message = "交易日期不能为空")
    private LocalDate transactionDate;

    private String description;

    private String note;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
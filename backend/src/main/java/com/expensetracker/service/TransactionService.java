package com.expensetracker.service;

import com.expensetracker.dto.TransactionDTO;
import com.expensetracker.entity.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;

public interface TransactionService {

    Page<TransactionDTO> getAllTransactions(Pageable pageable);

    Page<TransactionDTO> getTransactionsByType(Category.TransactionType type, Pageable pageable);

    Page<TransactionDTO> getTransactionsByFilters(
            LocalDate startDate,
            LocalDate endDate,
            Category.TransactionType type,
            Long categoryId,
            Pageable pageable);

    TransactionDTO getTransactionById(Long id);

    TransactionDTO createTransaction(TransactionDTO transactionDTO);

    TransactionDTO updateTransaction(Long id, TransactionDTO transactionDTO);

    void deleteTransaction(Long id);
}
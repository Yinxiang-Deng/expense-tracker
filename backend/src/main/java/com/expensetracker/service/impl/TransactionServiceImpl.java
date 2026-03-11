package com.expensetracker.service.impl;

import com.expensetracker.dto.TransactionDTO;
import com.expensetracker.entity.Category;
import com.expensetracker.entity.Transaction;
import com.expensetracker.entity.User;
import com.expensetracker.exception.ResourceNotFoundException;
import com.expensetracker.repository.CategoryRepository;
import com.expensetracker.repository.TransactionRepository;
import com.expensetracker.service.TransactionService;
import com.expensetracker.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class TransactionServiceImpl implements TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final UserService userService;

    @Override
    public Page<TransactionDTO> getAllTransactions(Pageable pageable) {
        User user = userService.getCurrentUser();
        return transactionRepository.findByUserIdOrderByTransactionDateDesc(user.getId(), pageable)
                .map(this::toDTO);
    }

    @Override
    public Page<TransactionDTO> getTransactionsByType(Category.TransactionType type, Pageable pageable) {
        User user = userService.getCurrentUser();
        return transactionRepository.findByUserIdAndType(user.getId(), type, pageable)
                .map(this::toDTO);
    }

    @Override
    public Page<TransactionDTO> getTransactionsByFilters(
            LocalDate startDate,
            LocalDate endDate,
            Category.TransactionType type,
            Long categoryId,
            Pageable pageable) {
        User user = userService.getCurrentUser();
        return transactionRepository.findByFilters(
                user.getId(), startDate, endDate, type, categoryId, pageable)
                .map(this::toDTO);
    }

    @Override
    public TransactionDTO getTransactionById(Long id) {
        User user = userService.getCurrentUser();
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", "id", id));

        if (!transaction.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Transaction", "id", id);
        }

        return toDTO(transaction);
    }

    @Override
    @Transactional
    public TransactionDTO createTransaction(TransactionDTO transactionDTO) {
        User user = userService.getCurrentUser();

        Category category = categoryRepository.findById(transactionDTO.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category", "id", transactionDTO.getCategoryId()));

        if (!category.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Category", "id", transactionDTO.getCategoryId());
        }

        Transaction transaction = Transaction.builder()
                .user(user)
                .category(category)
                .type(transactionDTO.getType())
                .amount(transactionDTO.getAmount())
                .transactionDate(transactionDTO.getTransactionDate())
                .description(transactionDTO.getDescription())
                .note(transactionDTO.getNote())
                .build();

        transaction = transactionRepository.save(transaction);
        return toDTO(transaction);
    }

    @Override
    @Transactional
    public TransactionDTO updateTransaction(Long id, TransactionDTO transactionDTO) {
        User user = userService.getCurrentUser();
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", "id", id));

        if (!transaction.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Transaction", "id", id);
        }

        if (transactionDTO.getCategoryId() != null) {
            Category category = categoryRepository.findById(transactionDTO.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Category", "id", transactionDTO.getCategoryId()));
            if (!category.getUser().getId().equals(user.getId())) {
                throw new ResourceNotFoundException("Category", "id", transactionDTO.getCategoryId());
            }
            transaction.setCategory(category);
        }

        if (transactionDTO.getType() != null) {
            transaction.setType(transactionDTO.getType());
        }
        if (transactionDTO.getAmount() != null) {
            transaction.setAmount(transactionDTO.getAmount());
        }
        if (transactionDTO.getTransactionDate() != null) {
            transaction.setTransactionDate(transactionDTO.getTransactionDate());
        }
        if (transactionDTO.getDescription() != null) {
            transaction.setDescription(transactionDTO.getDescription());
        }
        if (transactionDTO.getNote() != null) {
            transaction.setNote(transactionDTO.getNote());
        }

        transaction = transactionRepository.save(transaction);
        return toDTO(transaction);
    }

    @Override
    @Transactional
    public void deleteTransaction(Long id) {
        User user = userService.getCurrentUser();
        Transaction transaction = transactionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", "id", id));

        if (!transaction.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Transaction", "id", id);
        }

        transactionRepository.delete(transaction);
    }

    private TransactionDTO toDTO(Transaction transaction) {
        return TransactionDTO.builder()
                .id(transaction.getId())
                .categoryId(transaction.getCategory().getId())
                .categoryName(transaction.getCategory().getName())
                .type(transaction.getType())
                .amount(transaction.getAmount())
                .transactionDate(transaction.getTransactionDate())
                .description(transaction.getDescription())
                .note(transaction.getNote())
                .createdAt(transaction.getCreatedAt())
                .updatedAt(transaction.getUpdatedAt())
                .build();
    }
}
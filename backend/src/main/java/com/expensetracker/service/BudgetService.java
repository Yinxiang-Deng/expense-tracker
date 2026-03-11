package com.expensetracker.service;

import com.expensetracker.dto.BudgetDTO;

import java.util.List;

public interface BudgetService {

    List<BudgetDTO> getBudgetsByMonth(Integer year, Integer month);

    BudgetDTO getBudgetById(Long id);

    BudgetDTO createBudget(BudgetDTO budgetDTO);

    BudgetDTO updateBudget(Long id, BudgetDTO budgetDTO);

    void deleteBudget(Long id);
}
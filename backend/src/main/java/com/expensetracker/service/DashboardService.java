package com.expensetracker.service;

import com.expensetracker.dto.DashboardDTO;
import com.expensetracker.dto.ExpenseDTO;
import com.expensetracker.dto.IncomeDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final ExpenseService expenseService;
    private final IncomeService incomeService;

    public DashboardDTO getDashboardData() {
        List<ExpenseDTO> expenses = expenseService.getUserExpenses();
        List<IncomeDTO> incomes = incomeService.getUserIncomes();

        double totalExpense = expenses.stream().mapToDouble(ExpenseDTO::getAmount).sum();
        double totalIncome = incomes.stream().mapToDouble(IncomeDTO::getAmount).sum();
        double totalBalance = totalIncome - totalExpense;

        List<ExpenseDTO> recentExpenses = expenses.stream()
                .sorted(Comparator.comparing(ExpenseDTO::getDate).reversed())
                .limit(5)
                .collect(Collectors.toList());

        List<IncomeDTO> recentIncomes = incomes.stream()
                .sorted(Comparator.comparing(IncomeDTO::getDate).reversed())
                .limit(5)
                .collect(Collectors.toList());

        Map<String, Double> expenseByCategory = new HashMap<>();
        for (ExpenseDTO expense : expenses) {
            String catName = expense.getCategory().getName();
            expenseByCategory.put(catName, expenseByCategory.getOrDefault(catName, 0.0) + expense.getAmount());
        }

        return DashboardDTO.builder()
                .totalBalance(totalBalance)
                .totalIncome(totalIncome)
                .totalExpense(totalExpense)
                .recentExpenses(recentExpenses)
                .recentIncomes(recentIncomes)
                .expenseByCategory(expenseByCategory)
                .build();
    }
}

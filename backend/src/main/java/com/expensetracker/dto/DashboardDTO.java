package com.expensetracker.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardDTO {
    private Double totalBalance;
    private Double totalIncome;
    private Double totalExpense;
    private List<ExpenseDTO> recentExpenses;
    private List<IncomeDTO> recentIncomes;
    private Map<String, Double> expenseByCategory;
}

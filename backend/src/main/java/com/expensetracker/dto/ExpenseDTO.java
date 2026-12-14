package com.expensetracker.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ExpenseDTO {
    private Long id;
    private String title;
    private Double amount;
    private LocalDate date;
    private String description;
    private CategoryDTO category;
    private Long categoryId; // Used for creation
}

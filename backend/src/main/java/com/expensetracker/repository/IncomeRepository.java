package com.expensetracker.repository;

import com.expensetracker.entity.Income;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface IncomeRepository extends JpaRepository<Income, Long> {
    @org.springframework.data.jpa.repository.EntityGraph(attributePaths = {"category"})
    List<Income> findByUserId(Long userId);
}
